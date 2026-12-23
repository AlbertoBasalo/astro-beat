import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

// La versión de la aplicación cambia en cada tag. Cargo recompila ese paquete siempre.
export function cacheKey(compiler: string, manifest: string, lock: string) {
  const normalize = (text: string) =>
    text.replace(/\r\n/g, "\n").replace(/(^name = "astro-beat"\nversion = )"[^"]+"/m, '$1"local"');
  const hash = createHash("sha256")
    .update(JSON.stringify([compiler.trim(), normalize(manifest), normalize(lock)]))
    .digest("hex");
  return "windows-2022-release-v1-" + hash;
}

if (import.meta.main) {
  const rust = Bun.spawnSync(["rustc", "-Vv"]);
  if (!rust.success) throw Error("No se pudo identificar rustc");
  console.log(
    "key=" +
      cacheKey(
        rust.stdout.toString(),
        readFileSync("src-tauri/Cargo.toml", "utf8"),
        readFileSync("src-tauri/Cargo.lock", "utf8"),
      ),
  );
}
