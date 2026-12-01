#!/usr/bin/env python3
"""Verify published v1.04 patches without requiring users' ROM files."""
from pathlib import Path
import hashlib, json, struct, zlib
root = Path(__file__).resolve().parents[1]
expected = {
    "spanish-releases.json": ("16777216:805E24CA", "16777216:2EB1C266", "327d8dd4436814e532df426a00dbf756628b76ed8169385c4835fb0853b31d0e"),
    "official-releases.json": ("16777216:9ED6BE84", "16777216:872A3AAE", "f15802fca12445e111e14def4bdf12c84bc7acf48f0453cbce82fac6d327612f"),
}
files = set()
for name, (base, target, full_hash) in expected.items():
    m = json.loads((root / "site" / "patches" / name).read_text())
    assert m["latest"] == "1.04" and m["target"] == target
    current = [e for e in m["patches"] if e["version"] == "1.04"]
    full = next(e for e in current if e["from"] == base and e["to"] == target)
    assert full["sha256"] == full_hash
    reachable = {target}
    while True:
        after = reachable | {e["from"] for e in m["patches"] if e["to"] in reachable}
        if reachable == after: break
        reachable = after
    assert set(m["versions"]) <= reachable
    for e in current:
        assert e["to"] in m["versions"]
        filename = Path(e["path"]).name
        files.add(filename)
        b = (root / "downloads" / filename).read_bytes()
        assert len(b) == e["bytes"] and b[:4] == b"BPS1"
        assert hashlib.sha256(b).hexdigest() == e["sha256"]
        sc, tc, pc = struct.unpack("<III", b[-12:])
        assert f"{sc:08X}" == e["from"].split(":")[1]
        assert f"{tc:08X}" == e["to"].split(":")[1]
        assert pc == zlib.crc32(b[:-4]) == int(e["crc"], 16)
        print("VERIFIED", filename)
assert files == {p.name for p in (root / "downloads").glob("*v1.04*.bps")}
assert len(files) == 10
assert not list((root / "downloads").glob("jessie-james-english-*.bps"))
assert not list((root / "downloads").glob("*.gba")) and not list((root / "downloads").glob("*.sav"))
