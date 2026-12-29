import {identify,validateEdge,applyBps} from "./bps.mjs";
async function digest(bytes) {
  return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", bytes)), x => x.toString(16).padStart(2, "0")).join("");
}

export function selectOfficialV12(manifest, language, key) {
  const edge = manifest.patches.find(entry => entry.download === `Jessie_James_${language}_QoL_v1.2.bps`);
  return edge?.from === key ? edge : edge ? manifest.patches.find(entry=>entry.id==="qol-upgrade"&&entry.language===language&&entry.from===key&&entry.to===edge.to) || null : null;
}

async function init() {
  const sections = document.querySelectorAll("[data-v12-language]");
  if (!sections.length || document.body.dataset.downloadsSuspended === "true") return;
  try {
    const response = await fetch("patches/additional-v12-qol.json", {cache:"no-cache"});
    if (!response.ok) throw Error();
    const manifest = await response.json();
    for (const section of sections) {
      const input = section.querySelector("input"), button = section.querySelector("button");
      const status = section.querySelector("[role=status]");
      let busy = false;
      input.disabled = false;
      input.addEventListener("change", () => {button.disabled = !input.files[0]; status.textContent = "";});
      button.addEventListener("click", async () => {
        if (busy || !input.files[0]) return;
        busy = button.disabled = input.disabled = true;
        status.textContent = "";
        try {
          const file = input.files[0];
          const language = section.dataset.v12Language;
          const expected = manifest.patches.find(edge => edge.download === `Jessie_James_${language}_QoL_v1.2.bps`);
          if (!expected || String(file.size) !== expected.from.split(":")[0]) {
            status.textContent = section.dataset.badRom;
            return;
          }
          const bytes = new Uint8Array(await file.arrayBuffer());
          const key=identify(bytes);
          if(key===expected.to){status.textContent=section.dataset.current||section.dataset.ok;return;}
          const edge = selectOfficialV12(manifest, language, key);
          if (!edge) {status.textContent = section.dataset.badRom; return;}
          const path = edge.path.replace(/^patches\//, document.body.dataset.patchBase || "patches/");
          const response = await fetch(path + "?sha=" + edge.sha256, {cache:"no-cache"});
          if (!response.ok) throw Error();
          const patch = new Uint8Array(await response.arrayBuffer());
          validateEdge(patch,edge);
          if (await digest(patch) !== edge.sha256) throw Error();
          const result = applyBps(bytes,patch);
          if (identify(result) !== edge.to) throw Error();
          const url = URL.createObjectURL(new Blob([result], {type:"application/octet-stream"}));
          const a = document.createElement("a");
          a.href = url; a.download = edge.output;
          document.body.append(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url),30000);
          status.textContent = section.dataset.ok;
        } catch {status.textContent = section.dataset.failed;}
        finally {busy = input.disabled = false; button.disabled = !input.files[0];}
      });
    }
  } catch {for (const section of sections) section.querySelector("[role=status]").textContent = section.dataset.failed;}
}
if (typeof document !== "undefined") init();
