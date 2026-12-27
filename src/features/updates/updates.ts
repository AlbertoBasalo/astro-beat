import { invoke, isTauri } from "@tauri-apps/api/core";
import { version } from "../../../package.json";
import verification from "../../../src-tauri/update-public.xml?raw";

type Release = {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  assets: { name: string }[];
};

function parts(value: string) {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(alpha|beta|rc)\.(0|[1-9]\d*))?$/.exec(value);
  if (!match) return;
  const numbers = [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    ["alpha", "beta", "rc", undefined].indexOf(match[4]),
    Number(match[5] ?? 0),
  ];
  return numbers.every(Number.isSafeInteger) ? numbers : undefined;
}

export function latestRelease(current: string, releases: Release[]) {
  let best = parts(current);
  if (!best) throw Error("Versión local inválida");
  let result;
  for (const release of releases) {
    if (release.draft || !release.tag_name.startsWith("v")) continue;
    const candidate = release.tag_name.slice(1);
    const values = parts(candidate);
    if (!values || (candidate.includes("-") && !candidate.includes("-beta."))) continue;
    if (release.prerelease && !candidate.includes("-beta.")) continue;
    if (!current.includes("-beta.") && candidate.includes("-beta.")) continue;
    const difference = values.findIndex((n, i) => n !== best![i]);
    if (difference < 0 || values[difference] < best[difference]) continue;
    const zip = "Astro-beat-" + candidate + "-windows-x64.zip";
    if (!release.assets.some((a) => a.name === zip)) continue;
    best = values;
    result = {
      version: candidate,
      signed: release.assets.some((a) => a.name === zip + ".sig"),
      checksum: release.assets.some((a) => a.name === "SHA256SUMS.txt"),
    };
  }
  return result;
}

export function setupUpdates(flush: () => Promise<void>, inLibrary: () => boolean) {
  const panel = document.querySelector<HTMLElement>("#updates")!;
  const check = panel.querySelector("button")!;
  const message = panel.querySelector("p")!;
  const dialog = panel.querySelector("dialog")!;
  const install = dialog.querySelector<HTMLButtonElement>("#install")!;
  const cancel = dialog.querySelector<HTMLButtonElement>("#cancel")!;
  panel.querySelector("small")!.textContent = "Astro-beat " + version;
  let target = "";
  check.onclick = async () => {
    check.disabled = true;
    message.textContent = "Consultando GitHub…";
    try {
      const response = await fetch(
        "https://api.github.com/repos/AlbertoBasalo/astro-beat/releases?per_page=100",
        { signal: AbortSignal.timeout(15000), cache: "no-store" },
      );
      if (!response.ok) throw Error();
      const next = latestRelease(version, await response.json());
      if (!next) message.textContent = "No hay una versión más reciente para Windows.";
      else if (!isTauri())
        message.textContent =
          "Versión " + next.version + " disponible. Abre Astro-beat en Windows para actualizar.";
      else if (!(await invoke<boolean>("updates_enabled")))
        message.textContent =
          "Versión " + next.version + " disponible. Instala desde la edición portátil de Windows x64.";
      else if (verification.trim() === "<!-- SHA256 -->" ? !next.checksum : !next.signed)
        message.textContent =
          "Versión " + next.version + " disponible. Faltan archivos para verificar la descarga.";
      else {
        target = next.version;
        message.textContent = "";
        dialog.querySelector("h2")!.textContent = "¿Actualizar a " + target + "?";
        if (inLibrary()) dialog.showModal();
        else message.textContent = "Versión " + target + " disponible. Vuelve a buscar para instalarla.";
      }
    } catch {
      message.textContent = "No se pudo consultar GitHub. Puedes seguir practicando e intentarlo más tarde.";
    } finally {
      check.disabled = false;
    }
  };
  cancel.onclick = () => dialog.close();
  dialog.oncancel = (event) => {
    if (install.disabled) event.preventDefault();
  };
  install.onclick = async () => {
    install.disabled = cancel.disabled = true;
    install.textContent = "Verificando…";
    try {
      await flush();
      await invoke("install_update", { version: target });
    } catch {
      dialog.close();
      message.textContent =
        "No se pudo preparar la actualización. Revisa la conexión, la descarga y los permisos de la carpeta.";
      install.disabled = cancel.disabled = false;
      install.textContent = "Actualizar y reiniciar";
    }
  };
}
