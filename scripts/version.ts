import { readFileSync, writeFileSync } from "node:fs";

const [arg, tag] = Bun.argv.slice(2);
const check = arg === "--check";
const current = JSON.parse(readFileSync("package.json", "utf8")).version;
const version = check ? current : arg;
if (
  !version ||
  !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(?:alpha|beta|rc)\.(?:0|[1-9]\d*))?$/.test(version)
)
  throw Error("Usa una versión como 0.1.0 o 0.2.0-beta.1");
if (tag !== undefined && tag !== "v" + version) throw Error("El tag debe ser v" + version);

const files: [string, RegExp][] = [
  ["package.json", /("version":\s*")([^"]+)"/],
  ["src-tauri/tauri.conf.json", /("version":\s*")([^"]+)"/],
  ["src-tauri/Cargo.toml", /(\[package\][\s\S]*?\nversion = ")([^"]+)"/],
  ["src-tauri/Cargo.lock", /(\[\[package\]\]\r?\nname = "astro-beat"\r?\nversion = ")([^"]+)"/],
];
const updates = files.map(([path, pattern]) => {
  const text = readFileSync(path, "utf8");
  const match = text.match(pattern);
  if (!match || (check && match[2] !== version)) throw Error("Revisa la versión en " + path);
  return { path, text: text.replace(pattern, (_, prefix) => prefix + version + '"') };
});
if (!check) for (const { path, text } of updates) writeFileSync(path, text);
console.log("Astro-beat v" + version);
