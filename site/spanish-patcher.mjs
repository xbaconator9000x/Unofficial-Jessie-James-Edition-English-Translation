import {identify,findRoute,validateEdge,applyBps} from "./bps.mjs";
import {trackPatcherEvent, PATCH_EVENTS} from "./patch-events.mjs";
export function selectSpanishRoute(v11, v12, key, mode = "qol") {
  if (v12.officialBase && key === v12.officialBase) {
    const edge = v12.patches.find(edge => edge.id === "qol" && edge.from === key);
    return {edition: "1.2-official", label: "Versión oficial en español v1.2", route: edge ? [edge] : null, target: edge?.to, output: edge?.output};
  }
  if (key === v12.base) {
    const edge = v12.patches.find(edge => edge.id === mode && edge.from === key);
    return {edition:"1.2", label:"Versión original en español v1.2", route:edge ? [edge] : null, target:edge?.to, output:edge?.output};
  }
  const latest = v12.patches.find(edge => edge.id === "qol" && edge.from === v12.officialBase);
  if (latest && key === latest.to) return {edition:"1.2-current",label:"Versión 1.2 con QoL y Jessie",route:[],target:latest.to,output:latest.output};
  const upgrade = latest ? findRoute(v12.patches.filter(edge=>edge.id==="qol-upgrade"),key,latest.to) : null;
  if (upgrade?.length) return {edition:"1.2-upgrade",label:"Versión anterior del parche QoL 1.2",route:upgrade,target:latest.to,output:latest.output};
  const fixed = v12.patches.find(edge => edge.to === key);
  if (fixed) return {edition:"1.2-fixed", label:(fixed.id === "qol" || fixed.id === "legacy") ? "Versión 1.2 con QoL y corrección del guardado" : "Versión 1.2 con el guardado corregido", route:[]};
  return {edition:"1.1", label:v11.versions[key] || "ROM no reconocida", route:findRoute(v11.patches,key,v11.target), target:v11.target, output:"Jessie-James-Espanol-QoL-v" + v11.latest + ".gba"};
}

function initSpanishPatcher() {
const el = id => document.getElementById("es-" + id);
const downloadsSuspended = document.body.dataset.downloadsSuspended === "true";
const hostedPath = path => document.body.dataset.patchBase ? path.replace(/^patches\//,document.body.dataset.patchBase) : path;
const rom = el("rom-file"), local = el("patch-file"), run = el("patch-run"), download = el("patch-download");
const status = el("patch-status"), info = el("rom-info"), log = el("patch-log"), reportButton = el("copy-report");
const options = el("mode-options"), mode = el("mode");
let manifest, v12, selected = null, busy = false, report = [];
function note(message) { report.push(message); log.textContent = report.join("\n"); reportButton.disabled = false; }
function reset() { report = []; log.textContent = ""; status.textContent = ""; reportButton.disabled = true; }
function fail(error) { status.textContent = "No se ha podido aplicar el parche"; note("Error: " + (error.message || error)); }
const selection = () => selected && selectSpanishRoute(manifest,v12,selected.key,mode.value);
function lock(on) {
  busy = on;
  const pick = selection();
  const disabled = downloadsSuspended || on || !manifest || !v12;
  options.hidden = pick?.edition !== "1.2";
  mode.disabled = disabled || options.hidden;
  rom.disabled = disabled;
  local.disabled = disabled || pick?.route?.length !== 1;
  download.disabled = disabled;
  run.disabled = disabled || !pick?.route?.length;
}
async function hash(bytes) { if (!globalThis.crypto?.subtle) throw Error("No se puede comprobar SHA-256. Abre esta web mediante HTTPS."); return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), x => x.toString(16).padStart(2,"0")).join(""); }
function save(bytes,name) { const url = URL.createObjectURL(new Blob([bytes], {type:"application/octet-stream"})); const a = document.createElement("a"); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000); }
async function readPatch(edge, file) { let bytes; if (file) { if (file.size !== edge.bytes) throw Error("El tamaño del parche no coincide con el de la versión española."); bytes = new Uint8Array(await file.arrayBuffer()); } else { const r = await fetch(hostedPath(edge.path) + "?sha=" + edge.sha256,{cache:"no-cache"}); if (!r.ok) throw Error("No se encuentra el parche (HTTP " + r.status + ")."); bytes = new Uint8Array(await r.arrayBuffer()); } try { validateEdge(bytes,edge); } catch (e) { throw Error("El parche no coincide con la versión española esperada. (" + e.message + ")"); } if (await hash(bytes) !== edge.sha256) throw Error("La suma SHA-256 del parche no coincide."); return bytes; }
async function verify(bytes,key) {
  const expected = manifest.romSha256[key];
  if (identify(bytes) !== key || (expected && await hash(bytes) !== expected))
    throw Error("La ROM no coincide con la versión esperada.");
}
function describe() {
  const pick = selection();
  if (!pick) { info.textContent = "Selecciona una ROM para comprobar su compatibilidad."; return; }
  info.textContent = pick.label + " (" + selected.key.replace(":", " bytes, CRC32 ") + ")";
  note("ROM: " + info.textContent);
  if (pick.route === null) {
    status.textContent = "ROM incompatible";
    note("Utiliza la ROM original en español FINAL v1.1 o v1.2, o una versión anterior compatible del parche QoL. No utilices FireRed ni la versión inglesa.");
  } else if (!pick.route.length) {
    status.textContent = pick.edition === "1.2-fixed" ? "El guardado ya está corregido" : "Ya está actualizada";
    note("No hace falta aplicar otro parche.");
  } else {
    status.textContent = "ROM compatible";
    if (pick.edition === "1.2") note("Parche: " + mode.selectedOptions[0].textContent);
    else if (pick.edition === "1.2-official") note("Parche QoL para la v1.2 oficial.");
    else note("Actualización: " + pick.route.map(edge => "v" + edge.version).join(" → "));
  }
}
async function check() {
  if (downloadsSuspended || busy || !manifest || !v12) return;
  reset(); selected = null; mode.value = "qol"; local.value = ""; lock(true);
  try {
    const file = rom.files[0];
    if (file) {
      if (!file.size || file.size > 64*1024*1024) throw Error("Tamaño de ROM no compatible.");
      status.textContent = "Comprobando la ROM…";
      const bytes = new Uint8Array(await file.arrayBuffer());
      const key = identify(bytes);
      if (manifest.romSha256[key] && await hash(bytes) !== manifest.romSha256[key])
        throw Error("La suma SHA-256 de la ROM no coincide.");
      selected = {file,key};
    }
    describe();
  } catch(e) { info.textContent = "No se ha podido comprobar la ROM."; fail(e); }
  finally { lock(false); }
}
rom.addEventListener("change",check);
mode.addEventListener("change",() => { local.value = ""; reset(); describe(); lock(false); });
run.addEventListener("click",async () => {
  const pick = selection();
  if (downloadsSuspended || busy || !pick?.route?.length) return;
  reset(); lock(true);
  try {
    let bytes = new Uint8Array(await selected.file.arrayBuffer());
    await verify(bytes,selected.key); note("Entrada: " + selected.key);
    const file = pick.route.length === 1 ? local.files[0] : null;
    for (const edge of pick.route) {
      status.textContent = "Aplicando el parche…";
      bytes = applyBps(bytes,await readPatch(edge,file));
      await verify(bytes,edge.to); note("Resultado verificado: " + edge.to);
    }
    save(bytes,pick.output);
    if (pick.edition === "1.1" || mode.value !== "save") trackPatcherEvent(PATCH_EVENTS.spanishRom);
    status.textContent = "Parche aplicado correctamente";
    note("Descarga iniciada. Conserva una copia de tu partida.");
  } catch(e) { fail(e); } finally { lock(false); }
});
download.addEventListener("click",async () => {
  if (downloadsSuspended || busy || !manifest || !v12) return;
  reset(); lock(true);
  try {
    const pick = selection();
    if (pick?.edition === "1.2-fixed" || pick?.edition === "1.2-current" || (selected && pick?.route === null))
      throw Error("Selecciona una ROM original compatible o descarga el BPS de la v1.2 desde los enlaces de abajo.");
    const edge = pick?.route?.length === 1 ? pick.route[0] : manifest.patches.find(x => x.from === "16777216:805E24CA" && x.to === manifest.target);
    if (!edge) throw Error("No hay un parche completo disponible.");
    const bytes = await readPatch(edge,null); save(bytes,edge.download || edge.path.split("/").pop());
    if (edge.id !== "save") trackPatcherEvent(PATCH_EVENTS.spanishBps);
    status.textContent = "Descarga del parche iniciada";
    note("Parche verificado: v" + edge.version);
    if (pick?.route?.length > 1) note("Este BPS completo requiere la ROM original FINAL v1.1. Para actualizar la ROM seleccionada, usa la actualización automática.");
  } catch(e) { fail(e); } finally { lock(false); }
});
reportButton.addEventListener("click",() => { if (report.length) save(report.join("\n")+"\n","jessie-james-informe-es.txt"); });
(async()=>{reset(); lock(true); try { const r = await fetch("patches/spanish-releases.json",{cache:"no-cache"}); if (!r.ok) throw Error("No se ha podido cargar la información del parche español."); const next = await fetch("patches/spanish-v12-save-fixes.json",{cache:"no-cache"}); if (!next.ok) throw Error("No se ha podido cargar la información de la v1.2."); [manifest,v12] = await Promise.all([r.json(),next.json()]); el("latest-version").textContent = manifest.latest; lock(false); if (downloadsSuspended) { el("hosted-patch-status").textContent = "Las descargas de parches están suspendidas temporalmente."; status.textContent = "Descargas suspendidas"; return; } await check(); const full = v12.patches.find(x=>x.from===v12.officialBase&&x.id==="qol") || manifest.patches.find(x=>x.from==="16777216:805E24CA"&&x.to===manifest.target); try { const result=await fetch(hostedPath(full.path)+"?sha="+full.sha256,{method:"HEAD",cache:"no-cache"}); el("hosted-patch-status").textContent=result.ok?"Parche disponible en esta web.":"Parche no disponible en la web. Puedes seleccionar el archivo BPS correspondiente."; } catch { el("hosted-patch-status").textContent="No se ha podido comprobar la disponibilidad del parche."; } } catch(e){ fail(e); lock(false); } })();
}
if (typeof document !== "undefined" && document.getElementById("es-rom-file")) initSpanishPatcher();
