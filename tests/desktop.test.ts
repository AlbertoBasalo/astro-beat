import { expect, test } from "bun:test";
import config from "../src-tauri/tauri.conf.json";

test("the desktop application and its window use the Astro-beat name", () => {
  expect(config.productName).toBe("Astro-beat");
  expect(config.app.windows[0]?.title).toBe(config.productName);
});
