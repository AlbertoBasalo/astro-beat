import { expect, test } from "bun:test";
import { releaseNotes } from "../scripts/notes";

const changelog = `# Historial

## 0.3.0 · 2027-02-01

- Novedad con [guía](docs/guia.md) y [web](https://example.com).

## 0.3.0-beta.1 · 2027-01-20

- Novedad de la beta.

## 0.2.9 · 2027-01-10
`;

test("SC0020 las notas enlazan las descargas y toman solo las novedades de su versión", () => {
  const notes = releaseNotes(changelog, "0.3.0");
  expect(notes).toContain("/releases/download/v0.3.0/Astro-beat-0.3.0-windows-x64-Setup.exe)");
  expect(notes).toContain("/releases/download/v0.3.0/Astro-beat-0.3.0-windows-x64.zip)");
  expect(notes).toContain("/blob/v0.3.0/docs/guia.md)");
  expect(notes).toContain("](https://example.com)");
  expect(notes).not.toContain("beta");
});

test("SC0020 una versión sin novedades en el historial no tiene notas", () => {
  expect(() => releaseNotes(changelog, "0.3.1")).toThrow("Faltan las novedades");
  expect(() => releaseNotes(changelog, "0.2.9")).toThrow("Faltan las novedades");
});
