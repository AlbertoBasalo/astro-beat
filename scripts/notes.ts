import { readFileSync } from "node:fs";

const REPO = "https://github.com/AlbertoBasalo/astro-beat";

export function releaseNotes(changelog: string, version: string) {
  const sections = changelog.replace(/\r\n/g, "\n").split(/^## /m).slice(1);
  const section = sections.find((text) => text.split("\n", 1)[0].split(" · ")[0].trim() === version);
  const news = section?.slice(section.indexOf("\n") + 1).trim();
  if (!section?.includes("\n") || !news)
    throw Error("Faltan las novedades de " + version + " en CHANGELOG.md");
  const tag = "v" + version;
  const file = `${REPO}/releases/download/${tag}/Astro-beat-${version}-windows-x64`;
  // Las rutas relativas del historial no funcionan en la página de la versión.
  const linked = news.replace(/\]\((?![a-z]+:|#)/g, `](${REPO}/blob/${tag}/`);
  return `**[Descargar el instalador para Windows x64](${file}-Setup.exe)** · [ZIP portátil](${file}.zip)\n\n${linked}\n`;
}

if (import.meta.main) {
  const version = Bun.argv[2];
  if (!version) throw Error("Indica la versión");
  process.stdout.write(releaseNotes(readFileSync("CHANGELOG.md", "utf8"), version));
}
