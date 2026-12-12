import {applyBps, identify, validateEdge} from "./bps.mjs";

export function v12PatchPath(path, patchBase = "patches/") {
  return path.replace(/^patches\//, patchBase);
}

export function findV12Option(manifest, id) {
  return manifest.patches.find(edge => edge.id === id && edge.from === manifest.base);
}

export async function checkV12Patch(bytes, edge) {
  validateEdge(bytes, edge);
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    n => n.toString(16).padStart(2, "0")).join("");
  if (hash !== edge.sha256) throw Error("Patch SHA-256 mismatch.");
}

function initV12Patcher() {
  const $ = id => document.getElementById("en12-" + id);
  const rom = $("rom"), mode = $("mode"), run = $("run"), status = $("status");
  if (document.body.dataset.downloadsSuspended === "true") return;
  const basePath = document.body.dataset.patchBase || "patches/";
  let manifest, selected, busy = false;
  function refresh() {
    rom.disabled = busy || !manifest;
    mode.disabled = busy || !manifest;
    run.disabled = busy || !selected || !findV12Option(manifest, mode.value);
  }
  function download(bytes, name) {
    const url = URL.createObjectURL(new Blob([bytes], {type: "application/octet-stream"}));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  rom.addEventListener("change", async () => {
    const file = rom.files[0];
    selected = undefined;
    if (!file) {
      status.textContent = "Choose the unpatched official English v1.2 ROM.";
      refresh();
      return;
    }
    busy = true;
    refresh();
    status.textContent = "Checking the ROM…";
    try {
      const expectedSize = Number(manifest.base.split(":")[0]);
      if (file.size !== expectedSize) throw Error("Wrong ROM size. Use the unpatched official English v1.2 ROM.");
      const input = new Uint8Array(await file.arrayBuffer());
      const key = identify(input);
      if (key !== manifest.base) {
        const fixed = manifest.patches.some(edge => edge.to === key);
        throw Error(fixed ? "This ROM is already fixed. Choose your original unpatched English v1.2 ROM to switch options." :
          "Wrong ROM checksum. Use the unpatched official English v1.2 ROM (CRC32 89DA40B6).");
      }
      selected = input;
      status.textContent = "Official English v1.2 detected. Choose one patch option.";
    } catch (e) {
      status.textContent = e.message;
    } finally {
      busy = false;
      refresh();
    }
  });
  mode.addEventListener("change", refresh);
  run.addEventListener("click", async () => {
    const edge = manifest && findV12Option(manifest, mode.value);
    if (busy || !selected || !edge) return;
    busy = true;
    refresh();
    status.textContent = "Checking and applying the patch…";
    try {
      const response = await fetch(v12PatchPath(edge.path, basePath) + "?sha=" + edge.sha256);
      if (!response.ok) throw Error("Patch unavailable. Try the BPS download below.");
      const bytes = new Uint8Array(await response.arrayBuffer());
      await checkV12Patch(bytes, edge);
      // applyBps checks both the source and patched output against the release CRC32.
      download(applyBps(selected, bytes), edge.output);
      status.textContent = "Patched successfully. Your ROM download has started.";
    } catch (e) {
      status.textContent = e.message;
    } finally {
      busy = false;
      refresh();
    }
  });
  refresh();
  fetch("patches/english-v12-save-fixes.json", {cache: "no-cache"})
    .then(response => {
      if (!response.ok) throw Error("Patch information is unavailable.");
      return response.json();
    })
    .then(data => {
      manifest = data;
      for (const edge of manifest.patches) {
        const link = $("download-" + edge.id);
        link.href = v12PatchPath(edge.path, basePath);
      }
      refresh();
      if (rom.files.length) rom.dispatchEvent(new Event("change"));
    })
    .catch(error => {
      status.textContent = error.message + " Use the GitHub release link for the patch files.";
    });
}

if (typeof document !== "undefined") initV12Patcher();
