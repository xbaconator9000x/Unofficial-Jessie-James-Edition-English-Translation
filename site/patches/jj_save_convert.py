#!/usr/bin/env python3
"""
Jessie & James (any language): save converter, v1.1 layout -> v1.2 layout.

Works on saves from the official v1.1 ROMs (English or Spanish) and from the
unofficial QoL patches built on them (all use the same save layout). Give it a .sav file and it
works out what it is:

  v1.1 layout   -> converted to the v1.2 layout
  v1.2 layout   -> already fine, nothing to do
  mixed slots   -> each slot is handled on its own
  not a save    -> refused

The input file is never modified. The converted save goes to a new file.

Usage:
  python3 jj_save_convert.py INPUT.sav [OUTPUT.sav]
  python3 jj_save_convert.py INPUT.sav --inspect      (report only)

Standard library only.
"""
import struct
import sys
from pathlib import Path

SECTOR = 0x1000
SECTORS_PER_SLOT = 14
SAVE_SIZE = 0x20000
SIGNATURE = 0x08012025
FOOTER_ID, FOOTER_SUM, FOOTER_SIG, FOOTER_CNT = 0xFF4, 0xFF6, 0xFF8, 0xFFC

# (offset, size) per sector id, read from the ROM tables (v1.1 at 0x3FEC94,
# v1.2 at 0xA9D300). ids 0 = SaveBlock2, 1-4 = SaveBlock1, 5-13 = PC storage.
LAYOUT_V11 = [(0x0, 0xF24), (0x0, 0xF80), (0xF80, 0xF80), (0x1F00, 0xF80), (0x2E80, 0xEE8),
              (0x0, 0xF80), (0xF80, 0xF80), (0x1F00, 0xF80), (0x2E80, 0xF80), (0x3E00, 0xF80),
              (0x4D80, 0xF80), (0x5D00, 0xF80), (0x6C80, 0xF80), (0x7C00, 0x7D0)]
LAYOUT_V12 = [(0x0, 0xF24), (0x0, 0xFF0), (0xFF0, 0xFF0), (0x1FE0, 0xFF0), (0x2FD0, 0xD98),
              (0x0, 0xFF0), (0xFF0, 0xFF0), (0x1FE0, 0xFF0), (0x2FD0, 0xFF0), (0x3FC0, 0xFF0),
              (0x4FB0, 0xFF0), (0x5FA0, 0xFF0), (0x6F90, 0xFF0), (0x7F80, 0x450)]
GROUPS = {"SaveBlock2": [0], "SaveBlock1": [1, 2, 3, 4], "PCStorage": list(range(5, 14))}
EXT_SECTORS = (30, 31)  # v1.2 extra flag storage


def checksum(data):
    total = 0
    for (w,) in struct.iter_unpack("<I", data[: len(data) // 4 * 4]):
        total = (total + w) & 0xFFFFFFFF
    return ((total >> 16) + total) & 0xFFFF


def read_slot(sav, slot, layout):
    """Return (counter, {id: data}) if all 14 sectors are valid under layout, else None."""
    found, counter = {}, None
    for i in range(SECTORS_PER_SLOT):
        base = (slot * SECTORS_PER_SLOT + i) * SECTOR
        sec = sav[base: base + SECTOR]
        sid, csum, sig, cnt = struct.unpack_from("<HHII", sec, FOOTER_ID)
        if sig != SIGNATURE or sid >= SECTORS_PER_SLOT or sid in found:
            return None
        size = layout[sid][1]
        if checksum(sec[:size]) != csum:
            return None
        if counter is None:
            counter = cnt
        elif counter != cnt:
            return None
        found[sid] = (i, sec[:size])
    return counter, found


def join(found, layout):
    """Rebuild the three logical blocks from per-sector data."""
    out = {}
    for name, ids in GROUPS.items():
        blob = bytearray()
        for sid in ids:
            off, size = layout[sid]
            assert off == len(blob), (name, sid, off, len(blob))
            blob += found[sid][1]
        out[name] = bytes(blob)
    return out


def build_slot(slot, counter, positions, blocks, layout):
    """Return the 14 sector images for a slot in the given layout."""
    sectors = {}
    for name, ids in GROUPS.items():
        for sid in ids:
            off, size = layout[sid]
            sec = bytearray(SECTOR)
            sec[:size] = blocks[name][off: off + size]
            struct.pack_into("<HHII", sec, FOOTER_ID, sid, checksum(bytes(sec[:size])), SIGNATURE, counter)
            sectors[positions[sid]] = bytes(sec)
    return sectors


def classify(sav):
    info = []
    for slot in (0, 1):
        r11 = read_slot(sav, slot, LAYOUT_V11)
        r12 = read_slot(sav, slot, LAYOUT_V12)
        if r11 and r12:
            info.append(("ambiguous", r11))
        elif r11:
            info.append(("v1.1", r11))
        elif r12:
            info.append(("v1.2", r12))
        else:
            info.append(("invalid", None))
    return info


def ext_state(sav):
    secs = [sav[s * SECTOR:(s + 1) * SECTOR] for s in EXT_SECTORS]
    if all(set(s) == {0xFF} for s in secs):
        return "erased"
    if all(set(s) == {0} for s in secs):
        return "empty (valid, no extended flags)"
    return "contains data"


def describe(sav):
    lines = []
    for slot, (kind, res) in enumerate(classify(sav)):
        if res:
            lines.append(f"  slot {'AB'[slot]}: {kind} layout, save counter {res[0]}")
        else:
            lines.append(f"  slot {'AB'[slot]}: no valid save ({kind})")
    lines.append(f"  extended flag sectors (30/31): {ext_state(sav)}")
    return "\n".join(lines)


# ---------------------------------------------------------------------------
# Extended flag migration (flags 0x900-0x18FF)
#
# In v1.1 these flags share storage with the variables array (SaveBlock1 + 0x1000, 0x200 bytes):
# flag f lives at byte (f >> 3) - 0x120 of that array, bit (f & 7). v1.2 keeps them in a separate
# block (sectors 30/31, loaded to 0x0203C000), so a converted save has to split the two apart.
# Bytes holding only flags move across untouched. Where a script variable also lives in the byte,
# the variable only ever holds small constants, so higher bits are flags and low bits are the
# variable unless its value is not one the scripts can set (then the flag bits are best-effort).
# generated from a decode of every reachable script; English, Spanish, Korean and Chinese builds use the same
# scripts (Korean adds 0xF37), so one table covers every language
USED_FLAGS = [3350, 3895, 4097, 4098, 4099, 4101, 4102, 4103, 4104, 4105, 4106, 4107, 4108, 4109, 4110, 4111, 4112, 4113, 4114, 4115, 4116, 4117, 4118, 4119, 4120, 4121, 4122, 4123, 4124, 4125, 4127, 4128, 4129, 4130, 4131, 4132, 4134, 4135, 4136, 4137, 4138, 4139, 4140, 4141, 4142, 4143, 4144, 4145, 4146, 4148, 4149, 4150, 4151, 4152, 4153, 4154, 4160, 4161, 4162, 4163, 4169, 4170, 4171, 4174, 4175, 4176, 4177, 4178, 4179, 4180, 4181, 4182, 4183, 4184, 4185, 4186, 4187, 4188, 4189, 4190, 4191, 4192, 4193, 4194, 4195, 4197, 4198, 4199, 4200, 4201, 4202, 4204, 4205, 4206, 4207, 4208, 4209, 4210, 4211, 4212, 4226, 4227, 4228, 4229, 4230, 4231, 4232, 4234, 4235, 4236, 4237, 4238, 4239, 4240, 4241, 4242, 4243, 4244, 4245, 4246, 4248, 4249, 4250, 4251, 4252, 4253, 4257, 4259, 4260, 4261, 4262, 4263, 4264, 4265, 4266, 4267, 4268, 4269, 4270, 4271, 4272, 4273, 4274, 4275, 4276, 4277, 4278, 4279, 4280, 4281, 4282, 4283, 4284, 4285, 4286, 4287, 4288, 4289, 4290, 4291, 4292, 4293, 4294, 4295, 4296, 4297, 4298, 4299, 4300, 4301, 4302, 4303, 4304, 4305, 4306, 4307, 4308, 4309, 4310, 4311, 4312, 4313, 4314, 4315, 4316, 4319, 4320, 4321, 4322, 4323, 4325, 4326, 4327, 4328, 4329, 4330, 4335, 4336, 4337, 4338, 4339, 4340, 4341, 4345, 4346, 4347, 4348, 4349, 4350, 4351, 4352, 4353, 4354, 4356, 4357, 4358, 4359, 4360, 4361, 4362, 4363, 4364, 4365, 4366, 4367, 4368, 4369, 4370, 4371, 4372, 4373, 4374, 4375, 4376, 4377, 4378, 4379, 4380, 4381, 4382, 4383, 4384, 4385, 4386, 4387, 4388, 4392, 4393, 4394, 4395, 4396, 4399, 4400, 4401, 4402, 4403, 4404, 4405, 4406, 4407, 4408, 4409, 4410, 4411, 4412, 4413, 4414, 4415, 4416, 4418, 4419, 4420, 4421, 4422, 4423, 4424, 4425, 4427, 4429, 4430, 4431, 4432, 4433, 4434, 4435, 4436, 4437, 4438, 4439, 4440, 4441, 4442, 4443, 4444, 4445, 4446, 4447, 4448, 4449, 4450, 4452, 4453, 4454, 4455, 4456, 4457, 4458, 4459, 4460, 4461, 4462, 4463, 4464, 4465, 4466, 4467, 4468, 4469, 4470, 4471, 4472, 4473, 4474, 4475, 4476, 4477, 4478, 4479, 4480, 4481, 4482, 4483, 4484, 4485, 4486, 4487, 4488, 4489, 4490, 4491, 4492, 4493, 4494, 4495, 4496, 4497, 4498, 4499, 4500, 4501, 4502, 4503, 4504, 4505, 4506, 4507, 4508, 4509, 4510, 4511, 4512, 4513, 4514, 4515, 4516, 4517, 4518, 4519, 4520, 4521, 4522, 4523, 4524, 4525, 4526, 4527, 4528, 4529, 4530, 4531, 4532, 4533, 4534, 4535, 4536, 4537, 4538, 4539, 4540, 4541, 4542, 4543, 4544, 4545, 4546, 4547, 4548, 4549, 4550, 4551, 4552, 4553, 4554, 4555, 4556, 4557, 4558, 4559, 4560, 4561, 4562, 4563, 4564, 4565, 4566, 4567, 4568, 4569, 4570, 4571, 4572, 4573, 4574, 4575, 4576, 4577, 4578, 4579, 4580, 4581, 4582, 4584, 4585, 4586, 4587, 4588, 4589, 4590, 4591, 4592, 4593, 4594, 4595, 4596, 4597, 4598, 4599, 4600, 4601, 4602, 4603, 4604, 4605, 4606, 4607, 4608, 4609, 4610, 4611, 4612, 4613, 4614, 4615, 4616, 4617, 4618, 5152, 5879, 5914]
CONST_VARS = {0: [0, 1, 26, 27, 28], 4: [0, 5, 6, 7, 100], 5: [0, 100], 6: [0, 100], 7: [0, 100], 13: [0, 17], 14: [1], 15: [1], 16: [32, 34, 54, 72, 80, 81, 82, 83, 84, 85, 86, 87, 118, 147, 150, 205, 208], 38: [0], 62: [0], 73: [1, 2, 3, 4], 74: [1, 2, 3, 4], 75: [1, 2, 3, 4], 81: [0, 1, 2], 82: [1, 8, 9, 11, 15, 16, 257, 263, 264, 265, 267, 272, 4096, 4097, 4103, 4104, 4113, 4114, 4352, 4353, 4355, 4359, 4360, 4370, 8194, 8198, 8199, 8200, 8201, 8207, 8209, 8450, 8453, 8454, 8455, 8456, 8457, 8465, 12289, 12295, 12296, 12297, 12299, 12545, 12548, 12551, 12552, 12553, 16384, 16385, 16386, 16387, 16388, 16389, 16390, 16391, 16392, 16393, 16395, 16399, 16400, 16401, 16402, 16640, 16641, 16642, 16643, 16644, 16645, 16646, 16647, 16648, 16649, 16651, 16655, 16656, 16657, 16658, 65535], 83: [0], 84: [1, 2, 3, 4], 85: [1, 2, 3, 4, 6, 7, 8, 9], 87: [1, 2], 88: [1, 2], 90: [0, 1, 3, 8, 259, 775, 811, 1286, 1291, 1292, 1323, 1324, 1550, 2052, 2091, 2092, 2604, 3082, 3115, 4396, 5124, 5377, 7173, 8195, 8707, 9476, 9731, 9988, 12289, 14593, 15109, 16129, 16385, 23553, 24065], 91: [1, 2, 3, 4, 7, 8, 9, 10, 11, 14, 16, 18, 26, 31, 33, 37, 54, 60], 92: [1, 2, 4, 6, 7, 8, 9, 11, 13, 14, 17, 19, 27, 29, 33], 94: [0, 1], 96: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17], 97: [0, 1], 98: [0, 1, 2, 3], 99: [0, 1, 2], 100: [0, 100], 101: [0, 100], 102: [0, 100], 103: [0, 100], 104: [0, 1, 2, 3, 4], 106: [1, 2], 107: [0, 1, 2], 108: [1], 110: [0, 2], 112: [1], 113: [3, 4], 115: [0, 1, 2], 116: [0, 1, 2, 3], 117: [2, 3], 118: [0, 1, 2, 3, 4, 5, 6, 7], 120: [1, 2, 3, 4], 121: [1, 2, 3, 4], 123: [2, 3, 4], 124: [1, 2], 125: [1], 126: [2], 127: [1, 2], 128: [1], 129: [1], 130: [0, 1], 131: [1], 132: [1, 2], 133: [0, 1], 134: [0, 1], 136: [1], 137: [0, 1], 138: [1], 139: [1], 246: [0, 1, 2], 255: [0, 1]}
UNKNOWN_VARS = [1, 2, 3, 8, 49, 54, 58, 95, 111, 150]

VARS_OFFSET = 0x1000
EXT_SIZE = 0x200
EXT_PERSIST_START = 0x38      # v1.2 persists 0x0203C038 onward


def migrate_flags(sb1):
    """Split a v1.1 SaveBlock1 into (new SaveBlock1, 0x200-byte v1.2 extended flag array, notes)."""
    sb1 = bytearray(sb1)
    used = set(USED_FLAGS)
    flag_bytes = {(f >> 3) - 0x120 for f in used}
    ext = bytearray(EXT_SIZE)
    notes = []
    valid = {i: set(v) | {0} for i, v in CONST_VARS.items()}
    mask = {}
    for i, vs in CONST_VARS.items():
        m = 0
        for x in vs:
            m |= x
        mask[i] = m
    for b in sorted(flag_bytes):
        raw = sb1[VARS_OFFSET + b]
        var, hi = divmod(b, 2)[0], b & 1
        if var in UNKNOWN_VARS:
            notes.append("byte 0x%03x shared with a variable used in unknown ways (var 0x%04x), kept as variable only" % (b, 0x4000 + var))
            continue
        if var not in CONST_VARS:
            ext[b] = raw
            sb1[VARS_OFFSET + b] = 0
            continue
        if hi:                         # variable's high byte: constants never reach it, all flags
            ext[b] = raw
            sb1[VARS_OFFSET + b] = 0
            continue
        m = mask[var]
        cand = raw & m
        flags = raw & ~m & 0xFF
        keep = cand
        if cand not in valid[var]:
            # not a value the scripts can set: take the largest valid value that fits inside, rest = flag bits
            fits = [v for v in valid[var] if v & ~cand == 0]
            keep = max(fits, key=lambda v: (bin(v).count("1"), v))
            extra = cand & ~keep
            for bit in range(8):
                if extra >> bit & 1 and (0x900 + b * 8 + bit) in used:
                    flags |= 1 << bit
            notes.append("byte 0x%03x (var 0x%04x): low bits 0x%02x are not a value scripts set; read as var=%d plus flag bits" % (b, 0x4000 + var, cand, keep))
        ext[b] = flags
        sb1[VARS_OFFSET + b] = keep
    return bytes(sb1), bytes(ext), notes


def ext_sector_images(ext):
    """Sector 30 and 31 data (no footer) for a given 0x200-byte flag array."""
    data = bytearray(2 * 0xFF0)
    data[:EXT_SIZE - EXT_PERSIST_START] = ext[EXT_PERSIST_START:]
    return bytes(data[:0xFF0]).ljust(SECTOR, b"\x00"), bytes(data[0xFF0:]).ljust(SECTOR, b"\x00")


def convert(sav):
    out = bytearray(sav)
    changed = []
    notes = []
    best = None
    for slot, (kind, res) in enumerate(classify(sav)):
        if kind != "v1.1" or not res:
            continue
        counter, found = res
        positions = {sid: idx for sid, (idx, _) in found.items()}
        blocks = join(found, LAYOUT_V11)
        new_sb1, ext, slot_notes = migrate_flags(blocks["SaveBlock1"])
        blocks["SaveBlock1"] = new_sb1
        notes += ["slot %s: %s" % ("AB"[slot], n) for n in slot_notes]
        if best is None or counter >= best[0]:
            best = (counter, ext)
        for pos, img in build_slot(slot, counter, positions, blocks, LAYOUT_V12).items():
            base = (slot * SECTORS_PER_SLOT + pos) * SECTOR
            out[base: base + SECTOR] = img
        # self-check: the new slot must read back to the same blocks
        back = read_slot(bytes(out), slot, LAYOUT_V12)
        assert back and join(back[1], LAYOUT_V12) == blocks, "round-trip check failed"
        changed.append(slot)
    if changed:
        # v1.2 reads its extra flag block from sectors 30 and 31. A v1.1 save has none,
        # so write valid, empty ones (all flags clear) instead of leaving them erased.
        for s, img in zip(EXT_SECTORS, ext_sector_images(best[1])):
            if set(out[s * SECTOR:(s + 1) * SECTOR]) <= {0xFF, 0x00}:
                out[s * SECTOR:(s + 1) * SECTOR] = img
    return bytes(out), changed, notes


def main(argv):
    args = [a for a in argv[1:] if not a.startswith("--")]
    inspect = "--inspect" in argv
    if not args:
        print(__doc__)
        return 2
    src = Path(args[0])
    sav = src.read_bytes()
    if len(sav) != SAVE_SIZE:
        print(f"Not a 128 KB GBA save ({len(sav)} bytes). Expected {SAVE_SIZE}.")
        return 1
    print(f"{src.name}:")
    print(describe(sav))
    kinds = [k for k, _ in classify(sav)]
    if all(k == "invalid" for k in kinds):
        print("No valid save found. Nothing to convert.")
        return 1
    if "v1.1" not in kinds:
        print("Already in the v1.2 layout. Nothing to convert.")
        return 0
    if inspect:
        print("Would convert: yes")
        return 0
    out, changed, notes = convert(sav)
    dst = Path(args[1]) if len(args) > 1 else src.with_name(src.stem + "_v1.2.sav")
    if dst.resolve() == src.resolve():
        print("Refusing to overwrite the input file.")
        return 1
    dst.write_bytes(out)
    print(f"Converted slot(s) {', '.join('AB'[s] for s in changed)} -> {dst}")
    print("Extended flags (0x900-0x18FF) were split out of the variables area and moved to the v1.2 block.")
    if notes:
        print("Bytes where a flag and a variable shared storage and the split is a best guess:")
        for n in notes:
            print("  " + n)
    print("Flags already lost to the v1.1 overlap bug cannot be recovered.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
