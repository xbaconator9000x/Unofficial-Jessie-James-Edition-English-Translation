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
  ["English", "16777216:847DA691", "16777216:FB4F95C8"],
  ["Spanish", "16777216:8EC990ED", "16777216:7072405A"],
  ["Korean", "17825792:9526CB68", "17825792:0F06B3EA"],
  ["Chinese", "33554432:F594C1EE", "33554432:FD09B131"]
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
// The exact publisher-supplied full releases and each previous→latest update.
for(const [lang,old,next,sha] of [
 ["English","16777216:D7C09A78","16777216:FB4F95C8","022053c81de6bbd0ca7238dde7db6620bc2ce88700f44a5e778601f19b0dfdb0"],
 ["Spanish","16777216:5CFD4FEA","16777216:7072405A","c80fbea435af27aace5a66ccdff128f8fb6782a0eec2e9390a51c9c9986e1e5b"],
 ["Korean","17825792:D92E0E12","17825792:0F06B3EA","1ecfeaad6a8580e32ecbe98a6491bb493e763a99d0a4ddf2338e640c6e75aba7"],
 ["Chinese","33554432:2FF50402","33554432:FD09B131","56262fc89f60691d401c30e41eb96e71f1d0ceaabdb4756e5d6ebec2c31ac98e"]]) {
 const manifest=lang==="English"?en:lang==="Spanish"?es:more;
 const full=manifest.patches.find(e=>e.download==="Jessie_James_"+lang+"_QoL_v1.2.bps");
 assert.equal(full.sha256,sha);assert.equal(full.to,next);
 const update=manifest.patches.find(e=>e.from===old&&e.to===next);
 await checkPatch(load(update.path),update);
 if(lang==="English") assert.deepEqual(selectEnglishRoute(json("official-releases"),en,old).route,[update]);
 else if(lang==="Spanish")assert.deepEqual(selectSpanishRoute(json("spanish-releases"),es,old).route,[update]);
 else assert.equal(selectOfficialV12(more,lang,old),update);
}
for(const e of es.patches)await checkPatch(load(e.path),e);
assert.equal(selectSpanishRoute(json("spanish-releases"),es,es.base).target,"16777216:7072405A");
assert.equal(selectSpanishRoute(json("spanish-releases"),es,es.base,"legacy").target,"16777216:4CF2873A");
assert.equal(selectSpanishRoute(json("spanish-releases"),es,es.base,"save").target,"16777216:8EC990ED");
// Every earlier English v1.2 QoL route reaches the same corrected build.
const official = json("official-releases");
const current = "16777216:FB4F95C8", previous = "16777216:0335510A", legacy = "16777216:9D8122BB", priorEnglish = "16777216:D0A02528";
const full = en.patches.find(e=>e.from===en.officialBase&&e.id==="qol");
const first = en.patches.find(e=>e.id==="qol"&&e.from===en.base);
const intermediate = en.patches.find(e=>e.id==="qol-upgrade"&&e.from==="16777216:8F8AE9FA");
const latestUpgrade = en.patches.find(e=>e.id==="qol-upgrade"&&e.from==="16777216:24F8715A");
const finalUpgrade = en.patches.find(e=>e.from==="16777216:D7C09A78"&&e.to===current);
const correction = en.patches.find(e=>e.id==="qol-upgrade"&&e.from===previous);
const legacyUpgrade = en.patches.find(e=>e.id==="qol-upgrade"&&e.from===legacy);
const priorUpgrade = en.patches.find(e=>e.id==="qol-upgrade"&&e.from===priorEnglish);
for(const edge of en.patches) await checkPatch(load(edge.path),edge);
assert.equal(full.to,current);
assert.deepEqual(selectEnglishRoute(official,en,en.base).route,[first]);
assert.deepEqual(selectEnglishRoute(official,en,en.base,"save").route,null);
assert.deepEqual(selectEnglishRoute(official,en,en.officialBase).route,[full]);
assert.deepEqual(selectEnglishRoute(official,en,legacy).route,[legacyUpgrade,latestUpgrade,finalUpgrade]);
assert.deepEqual(selectEnglishRoute(official,en,priorEnglish).route,[priorUpgrade,correction,latestUpgrade,finalUpgrade]);
assert.deepEqual(selectEnglishRoute(official,en,previous).route,[correction,latestUpgrade,finalUpgrade]);
assert.equal(selectEnglishRoute(official,en,current).route.length,0);
assert.equal(selectEnglishRoute(official,en,"16777216:9ED6BE84").target,official.target);
assert.equal(en.romSha256[priorEnglish], "ccf2963ef780274326ae4db1dd39c136139f69ed22ee02a8c2134d727bd4f1b7");
assert.equal(en.romSha256[previous], "4295443c87694a1eb19ed0630af89ed9683fc90111f2e427e2591ce2010e041f");
assert.equal(en.romSha256[current], "38503ce9f81712d6bae0b210ff5654a07f9a86d7d29c91ec6902b1db81aa3e90");
assert.equal(full.sha256,"022053c81de6bbd0ca7238dde7db6620bc2ce88700f44a5e778601f19b0dfdb0");
assert.equal(full.bytes,1000504);
assert.deepEqual(selectEnglishRoute(official,en,intermediate.from).route,[intermediate,latestUpgrade,finalUpgrade]);
assert.throws(()=>applyBps(new Uint8Array(16777216),load(priorUpgrade.path)),/Wrong ROM checksum/);
// The explicitly selected migration stays separate from v1.1's default route.
const v11Page=load("patches/Jessie_James_English_v1.1_to_Playable_Jessie.html").toString();
const explicit=Buffer.from(v11Page.match(/<script id="patch" type="application\/octet-stream">([^<]+)<\/script>/)[1],"base64");
await checkPatch(explicit,{from:"16777216:9ED6BE84",to:"16777216:D7C09A78",bytes:809902,crc:"3A7085F9",sha256:"7e75434992d8185dbd72b8030e085841cda81018f33d8ff24ff226ac76f10946"});
assert.match(v11Page,/Use the separate save converter for v1.1 saves/);
const source = Uint8Array.from([1,2,3]);
const target = Uint8Array.from([3,2,1]);
const int = i => {const b = Buffer.alloc(4); b.writeUInt32LE(i); return b;};
const partial = Buffer.concat([Buffer.from([66,80,83,49,131,131,128,137,...target]), int(crc32(source)),int(crc32(target))]);
const payload=Buffer.concat([partial,int(crc32(partial))]);
const edge={from:identify(source),to:identify(target),download:"Jessie_James_Korean_QoL_v1.2.bps",
  path:"patches/Jessie_James_Korean_QoL_v1.2.bps", output:"Test.gba", crc:crc32(partial).toString(16).padStart(8,"0").toUpperCase(),
  sha256:createHash("sha256").update(payload).digest("hex"),bytes:payload.length};
const earlier=Uint8Array.from([4,5,6]);
const previousBody=Buffer.concat([Buffer.from([66,80,83,49,131,131,128,137,...target]),int(crc32(earlier)),int(crc32(target))]);
const priorPayload=Buffer.concat([previousBody,int(crc32(previousBody))]);
const previousEdge={...edge,id:"qol-upgrade",language:"Korean",from:identify(earlier),path:"patches/older-to-current.bps",download:"older-to-current.bps",bytes:priorPayload.length,crc:crc32(previousBody).toString(16).padStart(8,"0").toUpperCase(),sha256:createHash("sha256").update(priorPayload).digest("hex")};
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
    {ok:true,json:async()=>({patches:[edge,previousEdge]})}:{ok:true,arrayBuffer:async()=>Uint8Array.from(path.includes("older-to-current")?priorPayload:payload).buffer};};
  const tm=globalThis.setTimeout;globalThis.setTimeout=()=>0;
  try {
    await import("../site/v12-patcher.mjs?fixture="+(patchBase||"main"));
    await new Promise(resolve=>setImmediate(resolve));
    await nodes.button.click();
    assert.deepEqual(picked,["Test.gba"]);
    assert.equal(nodes["[role=status]"].textContent,"ok");
    assert.ok(requests.at(-1).startsWith((patchBase||"patches/")+edge.download));
    nodes.input.files=[{size:3,arrayBuffer:async()=>earlier.buffer}];await nodes.button.click();
    assert.deepEqual(picked,["Test.gba","Test.gba"]);assert.ok(requests.at(-1).includes("older-to-current.bps?sha="));
    nodes.input.files=[{size:3,arrayBuffer:async()=>target.buffer}];
    await nodes.button.click();
    assert.equal(nodes["[role=status]"].textContent,"ok");
    assert.equal(picked.length,2);
  } finally {globalThis.setTimeout=tm;delete globalThis.document;}
}
console.log("PASS: all four publisher CRCs, BPS integrity and routes; local patch-and-download with synthetic inputs");
