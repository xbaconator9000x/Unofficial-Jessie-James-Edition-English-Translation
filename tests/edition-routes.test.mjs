import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {findRoute} from "../site/bps.mjs";
const root = new URL("../site/",import.meta.url);
const read = name => readFileSync(new URL(name,root),"utf8");
const es = JSON.parse(read("patches/spanish-releases.json"));
const official = JSON.parse(read("patches/official-releases.json"));
for(const [m,base,target] of [[es,"16777216:805E24CA","16777216:2EB1C266"],[official,"16777216:9ED6BE84","16777216:872A3AAE"]]) {
  assert.equal(m.latest,"1.04");
  assert.equal(m.target,target);
  assert.equal(findRoute(m.patches,base,target).length,1);
  assert.deepEqual(findRoute(m.patches,target,target),[]);
  for(const key of Object.keys(m.versions)) assert.notEqual(findRoute(m.patches,key,target),null,key);
}
for(const [m,other] of [[es,official],[official,es]]) {
  for(const key of Object.keys(other.versions)) assert.equal(findRoute(m.patches,key,m.target),null);
  for(const crc of ["C043455C","43CAA1F3","5DAE93EA","6E1E5095"]) assert.equal(findRoute(m.patches,"16777216:"+crc,m.target),null);
}
assert.equal(findRoute(official.patches,"16777216:EF0BB0A2",official.target).length,1);
assert.equal(findRoute(es.patches,"16777216:1C4A1771",es.target).length,1);
for(const crc of ["7C042814","0486144D","58F089B9","222A0072"]) assert.equal(findRoute(es.patches,"16777216:"+crc,es.target).length,2);
const html=read("index.html"), nav=html.match(/<nav class="main-menu"[\s\S]*?<\/nav>/)[0];
const sectionIds=[...html.matchAll(/<section class="window" id="([^"]+)"/g)].map(x=>x[1]);
assert.deepEqual(sectionIds,["choose-version","story","translation","screenshots","qol-screenshots","fanart","official","spanish","korean","chinese","save-converter","report","changelog"]);
assert.ok(html.includes('<span id="english-v12"></span>'), "Keep the old v1.2 bookmark");
assert.ok(html.includes('id="es-hosted-patch-status"'));
const chooser=html.match(/<section class="window" id="choose-version"[\s\S]*?<\/section>/)[0];
const cards=[...chooser.matchAll(/<article class="edition-choice[^"]*"[^>]*>([\s\S]*?)<\/article>/g)].map(x=>x[1]);
assert.equal(cards.length,4);
assert.ok(html.indexOf('<div class="music-strip"')<html.indexOf(nav)&&html.indexOf(nav)<html.indexOf(chooser));
assert.deepEqual(cards.map(card=>card.match(/href="#([^"]+)"/)[1]),["official","spanish","korean","chinese"]);
assert.ok(cards[0].includes("official English v1.2")&&cards[1].includes("v1.2 oficial en español"));
assert.ok(chooser.includes("official English translation")&&chooser.includes("original Spanish release"));
assert.ok([...nav.matchAll(/href="#([^"]+)"/g)].every(x=>sectionIds.includes(x[1])));
assert.ok(html.includes("Original game by MrNightology")&&html.includes("QoL for official game v1.2"));
for (const id of ["official","spanish"]) {
  const section=html.match(new RegExp('<section class="window" id="'+id+'">[\\s\\S]*?<\\/section>'))[0];
  assert.ok(section.includes('href="#choose-version"'));
}
for(const id of ["rom-file","patch-file","patch-run","patch-download","patch-status","patch-log","copy-report","rom-info","latest-version"]) {
  for(const prefix of ['es-','official-']) assert.equal([...html.matchAll(new RegExp('id="'+prefix+id+'"','g'))].length,1);
  assert.ok(!html.includes('id="'+id+'"'));
}
assert.ok(read("spanish-patcher.mjs").includes("patches/spanish-releases.json"));
assert.ok(read("patcher.mjs").includes("patches/official-releases.json"));
assert.match(nav, /<a href="#official">Patches<\/a>/, "Patches must jump to the live English ROM picker, not its promo card");
const english = html.split('<section class="window" id="official">')[1].split("</section>")[0];
assert.ok(english.indexOf('href="#spanish"') < english.indexOf('id="official-rom-file"'), "Show the Spanish patch directly above the English picker");
const spanish = html.split('<section class="window" id="spanish">')[1].split("</section>")[0];
assert.ok(spanish.indexOf('id="es-rom-file"') < spanish.indexOf("Modo difícil opcional"), "Keep the Spanish file picker above the long feature notes");
const gallery=html.match(/<section class="window" id="qol-screenshots">[\s\S]*?<\/section>/)[0];
assert.deepEqual([...gallery.matchAll(/<img src="([^"]+)"/g)].map(x=>x[1]),["english-battle-mode.gif","english-hard-mode.gif","english-exp-all.png","english-save-mode.png","english-battle-qol.gif","english-battle-qol-2.gif"]);
assert.equal([...nav.matchAll(/href="#([^"]+)"/g)].length,8);
console.log("Four independent QoL routes, navigation order and separate controls passed");

assert.ok(!html.includes('id="official-mode-options"'));
assert.ok(html.includes("Parche QoL anterior + corrección del guardado"));
assert.ok(html.includes("QoL for official English v1.2"));
assert.ok(html.includes("QoL para la v1.2 oficial en español"));
