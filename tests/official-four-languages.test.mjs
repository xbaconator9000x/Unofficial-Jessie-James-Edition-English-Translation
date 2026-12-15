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
  ["English", "16777216:847DA691", "16777216:9D8122BB"],
  ["Spanish", "16777216:8EC990ED", "16777216:074A2A7F"],
  ["Korean", "17825792:9526CB68", "17825792:3F0E8BCE"],
  ["Chinese", "33554432:F594C1EE", "33554432:455E0342"]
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
