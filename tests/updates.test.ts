import { expect, test } from "bun:test";
import { latestRelease } from "../src/features/updates/updates";

function release(version: string, signed = true) {
  const zip = "Astro-beat-" + version + "-windows-x64.zip";
  return {
    tag_name: "v" + version,
    draft: false,
    prerelease: version.includes("-"),
    assets: (signed ? [zip, zip + ".sig"] : [zip]).map((name) => ({ name })),
  };
}

test("una beta admite una estable y betas posteriores en orden numérico", () => {
  const list = [release("1.0.0-beta.10"), release("1.0.0-beta.2"), release("1.1.0-rc.1")];
  expect(latestRelease("1.0.0-beta.1", list)?.version).toBe("1.0.0-beta.10");
  expect(latestRelease("1.0.0-beta.1", [...list, release("1.0.0")])?.version).toBe("1.0.0");
  expect(latestRelease("0.9.0", list)).toBeUndefined();
});

test("ignora borradores, versiones antiguas y paquetes incorrectos y distingue la falta de firma", () => {
  const list = [
    release("1.0.0"),
    release("0.9.0"),
    release("mal"),
    { ...release("2.0.0"), draft: true },
    { ...release("3.0.0"), assets: [] },
  ];
  expect(latestRelease("1.0.0", list)).toBeUndefined();
  const personal = release("1.1.0", false);
  personal.assets.push({ name: "SHA256SUMS.txt" });
  expect(latestRelease("1.0.0", [...list, personal])).toEqual({
    version: "1.1.0",
    signed: false,
    checksum: true,
  });
});
