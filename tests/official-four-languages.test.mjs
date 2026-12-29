import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {selectOfficialV12} from "../site/v12-patcher.mjs";
import {selectSpanishRoute} from "../site/spanish-patcher.mjs";
import {checkPatch,selectEnglishRoute} from "../site/patcher.mjs";
import {applyBps,crc32,identify} from "../site/bps.mjs";

const load = path => readFileSync(new URL("../site/" + path, import.meta.url));
const json = name => JSON.parse(load("patches/" + name + ".json"));
const en = json("english-v12-save-fixes"), es = json("spanish-v12-save-fixes");
const more = json("additional-v12-qol");
const variants = [
  ["English", "16777216:847DA691", "16777216:24F8715A"],
  ["Spanish", "16777216:8EC990ED", "16777216:AFC5A4C8"],
  ["Korean", "17825792:9526CB68", "17825792:1E766550"],
  ["Chinese", "33554432:F594C1EE", "33554432:49D3C3EE"]
];
const page = load("index.html").toString();
for (const [lang, source, target] of variants) {
  const [selector, manifest, legacy] = lang === "English"
    ? [selectEnglishRoute, en, json("official-releases")]
    : lang === "Spanish" ? [selectSpanishRoute, es, json("spanish-releases")] : [null, more, null];
  const e = manifest.patches.find(x => x.from === source && x.id === "qol");
  assert.ok(e);
  assert.equal(e.to, target);
  assert.ok(page.includes(source.split(":")[1]));
  assert.ok(page.includes(e.path));
  await checkPatch(load(e.path),e);
  if (selector) {
    const pick=selector(legacy,manifest,source);
    assert.equal(pick.edition,"1.2-official");
    assert.deepEqual(pick.route,[e]);
    assert.equal(selector(legacy,manifest,target).route.length,0);
    for (const [,other] of variants.filter(([l])=>l!==lang)) assert.equal(selector(legacy,manifest,other).route,null);
  } else {
    assert.equal(selectOfficialV12(more,lang,source),e);
    for (const [,other] of variants.filter(([l])=>l!==lang)) assert.equal(selectOfficialV12(more,lang,other),null);
    assert.equal(selectOfficialV12(more,lang,target),null);
  }
}
// Every earlier English v1.2 QoL route reaches the same corrected build.
const official = json("official-releases");
const current = "16777216:24F8715A", previous = "16777216:0335510A", legacy = "16777216:9D8122BB", priorEnglish = "16777216:D0A02528";
const full = en.patches.find(e=>e.from===en.officialBase&&e.id==="qol");
const first = en.patches.find(e=>e.id==="qol"&&e.from===en.base);
const intermediate = en.patches.find(e=>e.id==="qol-upgrade"&&e.from==="16777216:8F8AE9FA");
const correction = en.patches.find(e=>e.id==="qol-upgrade"&&e.from===previous);
const legacyUpgrade = en.patches.find(e=>e.id==="qol-upgrade"&&e.from===legacy);
const priorUpgrade = en.patches.find(e=>e.id==="qol-upgrade"&&e.from===priorEnglish);
for(const edge of en.patches) await checkPatch(load(edge.path),edge);
assert.equal(full.to,current);
assert.deepEqual(selectEnglishRoute(official,en,en.base).route,[first]);
assert.deepEqual(selectEnglishRoute(official,en,en.base,"save").route,null);
assert.deepEqual(selectEnglishRoute(official,en,en.officialBase).route,[full]);
assert.deepEqual(selectEnglishRoute(official,en,legacy).route,[legacyUpgrade]);
assert.deepEqual(selectEnglishRoute(official,en,priorEnglish).route,[priorUpgrade,correction]);
assert.deepEqual(selectEnglishRoute(official,en,previous).route,[correction]);
assert.equal(selectEnglishRoute(official,en,current).route.length,0);
assert.equal(selectEnglishRoute(official,en,"16777216:9ED6BE84").target,official.target);
assert.equal(en.romSha256[priorEnglish], "ccf2963ef780274326ae4db1dd39c136139f69ed22ee02a8c2134d727bd4f1b7");
assert.equal(en.romSha256[previous], "4295443c87694a1eb19ed0630af89ed9683fc90111f2e427e2591ce2010e041f");
assert.equal(en.romSha256[current], "f2c27234123ff9fb1902cc304153a08cedad8422b54aa75e1eb128df13395cec");
assert.equal(full.sha256,"1cd3dae6aa890db6139c8a0f678162220496527325a9f53db4ff45cd9829a99a");
assert.equal(full.bytes,1000386);
assert.deepEqual(selectEnglishRoute(official,en,intermediate.from).route,[intermediate]);
assert.throws(()=>applyBps(new Uint8Array(16777216),load(priorUpgrade.path)),/Wrong ROM checksum/);
// The explicitly selected migration stays separate from v1.1's default route.
const v11Page=load("patches/Jessie_James_English_v1.1_to_Playable_Jessie.html").toString();
const explicit=Buffer.from(v11Page.match(/<script id="patch" type="application\/octet-stream">([^<]+)<\/script>/)[1],"base64");
await checkPatch(explicit,{from:"16777216:9ED6BE84",to:current,bytes:809902,crc:"C2A4BA50",sha256:"0249d274a86d0aee0349544903842b345592ec3f5d004afd176e59fcd9c6c561"});
assert.match(v11Page,/Use the separate save converter for v1.1 saves/);
const source = Uint8Array.from([1,2,3]);
const target = Uint8Array.from([3,2,1]);
const int = i => {const b = Buffer.alloc(4); b.writeUInt32LE(i); return b;};
const partial = Buffer.concat([Buffer.from([66,80,83,49,131,131,128,137,...target]), int(crc32(source)),int(crc32(target))]);
const payload=Buffer.concat([partial,int(crc32(partial))]);
const edge={from:identify(source),to:identify(target),download:"Jessie_James_Korean_QoL_v1.2.bps",
  path:"patches/Jessie_James_Korean_QoL_v1.2.bps", output:"Test.gba", crc:crc32(partial).toString(16).padStart(8,"0").toUpperCase(),
  sha256:createHash("sha256").update(payload).digest("hex"),bytes:payload.length};
const sourceFile={size:source.length,arrayBuffer:async()=>source.buffer};
for (const patchBase of [undefined,"launcher-patches/"]) {
  const picked=[], requests=[];
  const nodes={
    input:{files:[sourceFile],addEventListener:(event, fn)=>{nodes.input[event]=fn;}},
    button:{addEventListener:(event, fn)=>{nodes.button[event]=fn;}},
    "[role=status]":{},
  };
  globalThis.document={querySelectorAll:()=>[{dataset:{v12Language:"Korean",badRom:"bad",ok:"ok",failed:"failed"},querySelector:n=>nodes[n]}],
    body:{dataset:{patchBase},append(){}},createElement:()=>({click(){picked.push(this.download);},remove(){}})};
  globalThis.fetch=async path=>{requests.push(path);return path.endsWith(".json")?
    {ok:true,json:async()=>({patches:[edge]})}:{ok:true,arrayBuffer:async()=>Uint8Array.from(payload).buffer};};
  const tm=globalThis.setTimeout;globalThis.setTimeout=()=>0;
  try {
    await import("../site/v12-patcher.mjs?fixture="+(patchBase||"main"));
    await new Promise(resolve=>setImmediate(resolve));
    await nodes.button.click();
    assert.deepEqual(picked,["Test.gba"]);
    assert.equal(nodes["[role=status]"].textContent,"ok");
    assert.ok(requests.at(-1).startsWith((patchBase||"patches/")+edge.download));
    nodes.input.files=[{size:3,arrayBuffer:async()=>target.buffer}];
    await nodes.button.click();
    assert.equal(nodes["[role=status]"].textContent,"bad");
    assert.equal(picked.length,1);
  } finally {globalThis.setTimeout=tm;delete globalThis.document;}
}
console.log("PASS: all four publisher CRCs, BPS integrity and routes; local patch-and-download with synthetic inputs");
