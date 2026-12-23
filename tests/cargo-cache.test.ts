import { expect, test } from "bun:test";
import { cacheKey } from "../scripts/cargo-cache";

test("S0008R3 la caché sobrevive al cambio de beta y distingue dependencias y compilador", () => {
  const key = (version: string, dep = "1", rust = "rustc 1") => {
    const app = 'name = "astro-beat"\nversion = "' + version + '"';
    return cacheKey(
      rust,
      "[package]\n" + app,
      "[[package]]\n" + app + '\n[[package]]\nname = "tauri"\nversion = "' + dep + '"',
    );
  };
  expect(key("0.1.0-beta.3")).toBe(key("0.1.0-beta.4"));
  expect(key("0.1.0")).not.toBe(key("0.1.0", "2"));
  expect(key("0.1.0")).not.toBe(key("0.1.0", "1", "rustc 2"));
});
