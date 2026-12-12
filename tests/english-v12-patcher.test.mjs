import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {applyBps, crc32, hex, identify} from "../site/bps.mjs";
import {checkV12Patch, findV12Option, v12PatchPath} from "../site/english-v12-patcher.mjs";

const site = new URL("../site/", import.meta.url);
const load = path => readFileSync(new URL(path, site));
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const manifest = JSON.parse(load("patches/english-v12-save-fixes.json"));
assert.equal(manifest.base, "16777216:89DA40B6");
assert.deepEqual(manifest.patches.map(e => [e.id, e.to]), [
  ["save", "16777216:847DA691"], ["qol", "16777216:9D8122BB"]
]);
assert.equal(findV12Option(manifest, "unknown"), undefined);
assert.equal(findV12Option({...manifest, base: "16777216:9ED6BE84"}, "qol"), undefined);
for (const edge of manifest.patches) {
  const bytes = load(edge.path);
  await checkV12Patch(bytes, edge);
  assert.equal(v12PatchPath(edge.path, "launcher-patches/"), "launcher-patches/" + edge.path.split("/").pop());
  await assert.rejects(checkV12Patch(bytes, {...edge, sha256: "0".repeat(64)}), /SHA-256 mismatch/);
  await assert.rejects(checkV12Patch(bytes, {...edge, from: "16777216:9ED6BE84"}), /does not match/);
  assert.throws(() => applyBps(new Uint8Array(16777216), bytes), /Wrong ROM checksum/);
}
assert.equal(findV12Option(manifest, "save").bytes, 53);
assert.notEqual(findV12Option(manifest, "save").output, findV12Option(manifest, "qol").output);

// Exercise the browser handlers with two tiny source/target fixtures. No game bytes.
const source = Buffer.from([7, 8, 9]);
function fixture(id, output) {
  const target = Buffer.from(output);
  const body = Buffer.from([66,80,83,49,131,131,128,137,...target]);
  const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
  const patch0 = Buffer.concat([body, u32(crc32(source)), u32(crc32(target))]);
  const crc = crc32(patch0);
  const patch = Buffer.concat([patch0, u32(crc)]);
  return [{id, path: "patches/"+id+".bps", from: identify(source), to: identify(target),
    crc: hex(crc), bytes: patch.length, sha256: sha(patch), output: id+".gba"}, patch];
}
const [save, saveBps] = fixture("save", [4, 5, 6]);
const [qol, qolBps] = fixture("qol", [3, 2, 1]);
const id = name => "en12-" + name;
const names = ["rom","mode","run","status","download-save","download-qol"];
const nodes = Object.fromEntries(names.map(name => [id(name), {files: [], addEventListener(event, fn) {this[event]=fn;}}]));
const rom = nodes[id("rom")], mode = nodes[id("mode")], run = nodes[id("run")], status = nodes[id("status")];
mode.value = "save";
const picked = [];
const requests = [];
globalThis.document = {
  body: {dataset: {patchBase:"launcher-patches/"}, append() {}},
  getElementById: key => nodes[key],
  createElement: () => ({click() {picked.push(this.download);}, remove() {}})
};
globalThis.fetch = async path => {
  requests.push(path);
  if (path.endsWith(".json")) return {ok:true,json: async () => ({base:identify(source), patches:[save,qol]})};
  const bytes = path.includes("/save.bps") ? saveBps : qolBps;
  return {ok:true, arrayBuffer: async () => Uint8Array.from(bytes).buffer};
};
const timer = globalThis.setTimeout;
globalThis.setTimeout = () => 0;
try {
  await import("../site/english-v12-patcher.mjs?fixture");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(run.disabled, true);
  assert.equal(nodes[id("download-qol")].href, "launcher-patches/qol.bps");
  rom.files = [new Blob([new Uint8Array([1,2,3])])];
  await rom.change();
  assert.equal(run.disabled, true);
  assert.match(status.textContent, /Wrong ROM checksum/);
  rom.files = [new Blob([source])];
  await rom.change();
  assert.equal(run.disabled, false);
  await run.click();
  assert.deepEqual(picked, ["save.gba"]);
  mode.value = "qol";
  mode.change();
  await run.click();
  assert.deepEqual(picked, ["save.gba","qol.gba"]);
  assert.match(requests.at(-1), /^launcher-patches\/qol\.bps\?sha=/);
  rom.files = [new Blob([Buffer.from([3,2,1])])];
  await rom.change();
  assert.match(status.textContent, /already fixed/);
  assert.equal(run.disabled, true);
} finally {
  globalThis.setTimeout = timer;
  delete globalThis.document;
}
console.log("PASS: both pinned English v1.2 patches, correct chooser routing, legacy mirror, wrong ROM and already-fixed refusal");
