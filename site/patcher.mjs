import {identify, findRoute, validateEdge, applyBps} from "./bps.mjs";
import {trackPatcherEvent, PATCH_EVENTS} from "./patch-events.mjs";

export function selectEnglishRoute(v11, v12, key, mode = "qol") {
  if (v12.officialBase && key === v12.officialBase) {
    const edge = v12.patches.find(edge => edge.id === "qol" && edge.from === key);
    return {edition: "1.2-official", label: "Official English v1.2", route: edge ? [edge] : null, target: edge?.to, output: edge?.output, qol: true};
  }
  if (key === v12.base) {
    const edge = v12.patches.find(edge => edge.id === mode && edge.from === key);
    return {edition: "1.2", label: "Official English v1.2", route: edge ? [edge] : null,
      target: edge?.to, output: edge?.output, qol: mode === "qol"};
  }
  const upgrade = v12.patches.find(edge => edge.id === "qol-upgrade" && edge.from === key);
  if (upgrade) return {edition: "1.2-upgrade", label: "English v1.2 QoL (previous build)", route: [upgrade], target: upgrade.to, output: upgrade.output, qol: true};
  const fixed = v12.patches.find(edge => edge.to === key);
  if (fixed) {
    return {edition: "1.2-fixed", label: fixed.id === "qol"
      ? "English v1.2 with QoL and save fix" : "English v1.2 with save fix", route: []};
  }
  return {edition: "1.1", label: v11.versions[key] || "Unrecognised ROM",
    route: findRoute(v11.patches, key, v11.target), target: v11.target,
    output: "Jessie-James-Official-English-QoL-v" + v11.latest + ".gba", qol: true};
}

export async function digest(bytes) {
  if (!globalThis.crypto?.subtle) throw Error("SHA-256 unavailable. Open this site over HTTPS.");
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    x => x.toString(16).padStart(2, "0")).join("");
}

export async function checkPatch(bytes, edge) {
  validateEdge(bytes, edge);
  if (await digest(bytes) !== edge.sha256) throw Error("Patch SHA-256 mismatch.");
}

function initEnglishPatcher() {
  const $ = id => document.getElementById("official-" + id);
  const downloadsSuspended = document.body.dataset.downloadsSuspended === "true";
  const hostedPath = path => path.replace(/^patches\//, document.body.dataset.patchBase || "patches/");
  const rom = $("rom-file"), manual = $("patch-file"), run = $("patch-run"), dl = $("patch-download");
  const log = $("patch-log"), status = $("patch-status"), info = $("rom-info"), copy = $("copy-report");
  const options = $("mode-options"), mode = $("mode");
  let v11, v12, selected = null, busy = false, report = [];
  const romSha = key => v12.romSha256?.[key] || v11.romSha256?.[key];
  const selection = () => selected && selectEnglishRoute(v11, v12, selected.key, mode.value);
  function note(message) { report.push(message); log.textContent = report.join("\n"); }
  function reset() { report = []; log.textContent = ""; status.textContent = ""; }
  function error(e) { status.textContent = "Unable to patch"; note(String(e.message || e)); }
  function save(bytes, name) {
    const url = URL.createObjectURL(new Blob([bytes], {type: "application/octet-stream"}));
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  async function readPatch(edge, local) {
    let bytes;
    if (local) {
      if (local.size !== edge.bytes) throw Error("Selected patch has the wrong size for this option.");
      bytes = new Uint8Array(await local.arrayBuffer());
    } else {
      const response = await fetch(hostedPath(edge.path) + "?sha=" + edge.sha256, {cache: "no-cache"});
      if (!response.ok) throw Error("Patch file is unavailable (HTTP " + response.status + "). Try the local BPS option.");
      bytes = new Uint8Array(await response.arrayBuffer());
    }
    await checkPatch(bytes, edge);
    return bytes;
  }
  function refresh() {
    const route = selection();
    const ready = !downloadsSuspended && !busy && !!v11 && !!v12;
    rom.disabled = !ready;
    options.hidden = route?.edition !== "1.2";
    mode.disabled = !ready || options.hidden;
    manual.disabled = !ready || route?.route?.length !== 1;
    run.disabled = !ready || !route?.route?.length;
    dl.disabled = !ready || route?.route?.length !== 1;
  }
  function describe() {
    const result = selection();
    if (!result) {
      info.textContent = "Choose a ROM to check compatibility.";
      return;
    }
    const [size, crc] = selected.key.split(":");
    info.textContent = result.label + " (" + size + " bytes, CRC32 " + crc + ")";
    note("ROM: " + info.textContent);
    if (result.route === null) {
      status.textContent = "Incompatible ROM";
      note("Use an official English v1.1 or v1.2 ROM, or a supported earlier English QoL build. Use the Español patcher for a Spanish ROM.");
    } else if (result.edition === "1.2-fixed") {
      status.textContent = "Already fixed";
      note("No patch required. To switch options, choose the original unpatched English v1.2 ROM.");
    } else if (!result.route.length) {
      status.textContent = "Already up to date";
      note("No patch required.");
    } else {
      status.textContent = result.edition === "1.2-upgrade" ? "Earlier English v1.2 QoL detected. Ready to update." : result.edition === "1.2-official" ? "Official English v1.2 detected. Ready to apply QoL." : result.edition === "1.2" ? "Official English v1.2 detected. Choose what to install." : "Compatible ROM. Ready to apply QoL v" + v11.latest + ".";
      note("Patch: " + (result.edition === "1.2-upgrade" ? "QoL update for previous v1.2 build" : result.edition === "1.2-official" ? "QoL for official v1.2" : result.edition === "1.2" ? (result.qol ? "QoL + save fix" : "Save fix only") :
        result.route.map(edge => "v" + edge.version).join(" → ")));
    }
  }
  async function check() {
    if (downloadsSuspended || busy || !v11 || !v12) return;
    reset(); selected = null; mode.value = "qol"; manual.value = "";
    busy = true; refresh();
    try {
      const file = rom.files[0];
      if (file) {
        if (file.size < 1 || file.size > 64 * 1024 * 1024) throw Error("Unsupported ROM size.");
        status.textContent = "Checking ROM…";
        const bytes = new Uint8Array(await file.arrayBuffer());
        const key = identify(bytes);
        if (romSha(key) && await digest(bytes) !== romSha(key))
          throw Error("ROM SHA-256 mismatch despite matching CRC32.");
        selected = {file, key};
      }
      describe();
    } catch (e) {
      info.textContent = "ROM could not be checked.";
      error(e);
    } finally { busy = false; refresh(); }
  }
  rom.addEventListener("change", check);
  mode.addEventListener("change", () => { manual.value = ""; reset(); describe(); refresh(); });
  run.addEventListener("click", async () => {
    const result = selection();
    if (downloadsSuspended || busy || !result?.route?.length) return;
    reset(); busy = true; refresh();
    try {
      note("Input: " + selected.key);
      let bytes = new Uint8Array(await selected.file.arrayBuffer());
      const sourceSha = romSha(selected.key);
      if (identify(bytes) !== selected.key || (sourceSha && await digest(bytes) !== sourceSha))
        throw Error("ROM changed after checking.");
      const local = result.route.length === 1 ? manual.files[0] : null;
      for (const edge of result.route) {
        status.textContent = "Checking and applying patch…";
        bytes = applyBps(bytes, await readPatch(edge, local));
        const targetSha = romSha(edge.to);
        if (targetSha && await digest(bytes) !== targetSha) throw Error("Output SHA-256 mismatch.");
        note("Verified output: " + edge.to);
      }
      if (identify(bytes) !== result.target) throw Error("Final ROM does not match the selected option.");
      save(bytes, result.output);
      if (result.qol) trackPatcherEvent(PATCH_EVENTS.officialRom);
      status.textContent = "Patched successfully";
      note("ROM download started. Keep your original ROM and back up your save.");
    } catch (e) { error(e); }
    finally { busy = false; refresh(); }
  });
  dl.addEventListener("click", async () => {
    const result = selection();
    if (downloadsSuspended || busy || result?.route?.length !== 1) return;
    reset(); busy = true; refresh();
    try {
      const edge = result.route[0];
      save(await readPatch(edge, null), edge.download || edge.path.split("/").pop());
      if (result.qol) trackPatcherEvent(PATCH_EVENTS.officialBps);
      status.textContent = "Patch downloaded";
      note("Verified BPS patch for the selected ROM and option.");
    } catch (e) { error(e); }
    finally { busy = false; refresh(); }
  });
  copy.addEventListener("click", () => {
    if (report.length) save(new TextEncoder().encode(report.join("\n") + "\n"), "jessie-james-patch-report.txt");
  });
  async function manifest(path) {
    const response = await fetch(path, {cache: "no-cache"});
    if (!response.ok) throw Error("Release information is unavailable.");
    return response.json();
  }
  function showChangelog() {
    const container = document.getElementById("changes");
    for (const [i, entry] of v11.changelog.entries()) {
      const details = document.createElement("details"); details.className = "changelog-version"; details.open = i === 0;
      const summary = document.createElement("summary"); summary.textContent = "QoL v" + entry.version + " -- " + entry.date;
      details.append(summary);
      const ul = document.createElement("ul"); ul.className = "plain-list";
      let nested = null, previous = null;
      for (const change of entry.changes) {
        const li = document.createElement("li");
        if (change.startsWith("-- ") && previous) {
          if (!nested) { nested = document.createElement("ul"); nested.className = "plain-list"; previous.append(nested); }
          li.textContent = change.slice(3); nested.append(li);
        } else {
          li.textContent = change; ul.append(li); previous = li; nested = null;
        }
      }
      details.append(ul); container.append(details);
    }
  }
  refresh();
  (async () => {
    try {
      [v11, v12] = await Promise.all([manifest("patches/official-releases.json"), manifest("patches/english-v12-save-fixes.json")]);
      $("latest-version").textContent = v11.latest;
      showChangelog();
      if (downloadsSuspended) { status.textContent = "Downloads suspended"; return; }
      refresh();
      await check();
    } catch (e) { error(e); }
  })();
}

if (typeof document !== "undefined") initEnglishPatcher();
