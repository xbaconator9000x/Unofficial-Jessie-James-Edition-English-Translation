import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {applyBps, crc32, hex, identify} from "../site/bps.mjs";
import {checkPatch, selectEnglishRoute} from "../site/patcher.mjs";

const site = new URL("../site/", import.meta.url);
const load = path => readFileSync(new URL(path, site));
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const manifest = JSON.parse(load("patches/english-v12-save-fixes.json"));
assert.equal(manifest.base, "16777216:89DA40B6");
assert.deepEqual(manifest.patches.filter(e => e.from === manifest.base).map(e => [e.id, e.to]), [
  ["save", "16777216:847DA691"], ["qol", "16777216:9D8122BB"]
]);
const official = JSON.parse(load("patches/official-releases.json"));
assert.equal(selectEnglishRoute(official, manifest, manifest.base).target, manifest.patches[1].to);
assert.equal(selectEnglishRoute(official, manifest, manifest.base, "unknown").route, null);
for (const edge of manifest.patches.filter(e => e.from === manifest.base)) {
  const bytes = load(edge.path);
  await checkPatch(bytes, edge);
  assert.equal(selectEnglishRoute(official, manifest, manifest.base, edge.id).target, edge.to);
  assert.equal(selectEnglishRoute(official, manifest, edge.to).edition, edge.to === manifest.officialBase ? "1.2-official" : "1.2-fixed");
  await assert.rejects(checkPatch(bytes, {...edge, sha256: "0".repeat(64)}), /SHA-256 mismatch/);
  await assert.rejects(checkPatch(bytes, {...edge, from: "16777216:9ED6BE84"}), /does not match/);
  assert.throws(() => applyBps(new Uint8Array(16777216), bytes), /Wrong ROM checksum/);
}
assert.equal(manifest.patches[0].bytes, 53);
assert.notEqual(manifest.patches[0].output, manifest.patches[1].output);
for (const key of Object.keys(official.versions)) {
  const pick = selectEnglishRoute(official, manifest, key, "save");
  assert.equal(pick.edition, "1.1");
  assert.equal(pick.target, official.target);
  assert.ok(pick.route);
}
const spanish = JSON.parse(load("patches/spanish-releases.json"));
for (const key of Object.keys(spanish.versions)) assert.equal(selectEnglishRoute(official, manifest, key).route, null);

// Exercise the browser handlers with two tiny source/target fixtures. No game bytes.
const source = Buffer.from([7, 8, 9]);
function fixture(id, output, input = source) {
  const target = Buffer.from(output);
  const body = Buffer.from([66,80,83,49,131,131,128,137,...target]);
  const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
  const patch0 = Buffer.concat([body, u32(crc32(input)), u32(crc32(target))]);
  const crc = crc32(patch0);
  const patch = Buffer.concat([patch0, u32(crc)]);
  return [{id, path: "patches/"+id+".bps", from: identify(input), to: identify(target),
    crc: hex(crc), bytes: patch.length, sha256: sha(patch), output: id+".gba"}, patch];
}
const [save, saveBps] = fixture("save", [4, 5, 6]);
const [qol, qolBps] = fixture("qol", [3, 2, 1]);
const oldSource = Buffer.from([1, 1, 1]);
const oldTarget = Buffer.from([1, 1, 2]);
const [oldEdge, oldBps] = fixture("old", oldTarget, oldSource);
oldEdge.version = "1.04";
const old = {latest:"1.04", versions:{[oldEdge.from]:"Official English v1.1", [oldEdge.to]:"QoL v1.04"},
  target:oldEdge.to, romSha256:{[oldEdge.from]:sha(oldSource), [oldEdge.to]:sha(oldTarget)}, patches:[oldEdge], changelog:[]};
const html = load("index.html").toString();
assert.equal((html.match(/id="official-rom-file"/g)||[]).length, 1);
assert.ok(!html.includes("en12-run") && html.includes('id="english-v12"'));
const id = name => "official-" + name;
const names = ["rom-file","patch-file","patch-run","patch-download","patch-log","patch-status","rom-info","copy-report","mode-options","mode","latest-version"];
for (const patchBase of [undefined, "launcher-patches/"]) {
  const nodes = Object.fromEntries(names.map(name => [id(name), {files: [], addEventListener(event, fn) {this[event]=fn;}}]));
  nodes.changes = {append() {}};
  const get = name => nodes[id(name)];
  const rom = get("rom-file"), mode = get("mode"), run = get("patch-run"), status = get("patch-status");
  const picked = [], requests = [];
  globalThis.document = {body:{dataset:{patchBase}, append() {}}, getElementById:key=>nodes[key],
    createElement:()=>({click(){picked.push(this.download);}, remove(){}})};
  globalThis.fetch = async path => {
    requests.push(path);
    if (path.endsWith("official-releases.json")) return {ok:true, json:async()=>old};
    if (path.endsWith(".json")) return {ok:true, json:async()=>({base:identify(source), patches:[save,qol]})};
    const bytes = path.includes("/save.bps") ? saveBps : path.includes("/old.bps") ? oldBps : qolBps;
    return {ok:true, arrayBuffer:async()=>Uint8Array.from(bytes).buffer};
  };
  const timer = globalThis.setTimeout;
  globalThis.setTimeout = () => 0;
  try {
    await import("../site/patcher.mjs?fixture=" + (patchBase || "main"));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(run.disabled, true);
    const choose = async bytes => {rom.files = [new Blob([bytes])]; await rom.change();};
    await choose(oldSource);
    assert.match(status.textContent, /Compatible ROM/);
    assert.equal(get("mode-options").hidden, true);
    await run.click();
    assert.deepEqual(picked, ["Jessie-James-Official-English-QoL-v1.04.gba"]);
    assert.ok(requests.at(-1).startsWith((patchBase || "patches/") + "old.bps?sha="));
    await choose(source);
    assert.match(status.textContent, /v1.2 detected/);
    assert.equal(get("mode-options").hidden, false);
    assert.equal(mode.value, "qol");
    await run.click();
    assert.equal(picked.at(-1), "qol.gba");
    mode.value = "save";
    mode.change();
    await run.click();
    assert.equal(picked.at(-1), "save.gba");
    assert.ok(requests.at(-1).startsWith((patchBase || "patches/") + "save.bps?sha="));
    await get("patch-download").click();
    assert.equal(picked.at(-1), "save.bps");
    for (const output of [[4,5,6], [3,2,1]]) {
      await choose(Uint8Array.from(output));
      assert.equal(run.disabled, true);
      assert.equal(get("mode-options").hidden, true);
      assert.match(status.textContent, /Already fixed/);
    }
    await choose(oldTarget);
    assert.match(status.textContent, /Already up to date/);
    assert.equal(run.disabled, true);
    await choose(Uint8Array.from([0,0,0]));
    assert.equal(run.disabled, true);
    assert.match(status.textContent, /Incompatible ROM/);
    await run.click();
    assert.equal(picked.length, 4);
  } finally {
    globalThis.setTimeout = timer;
    delete globalThis.document;
  }
}
console.log("PASS: shared English launcher detects both versions, applies all three choices, and refuses unknown or already-patched ROMs");
