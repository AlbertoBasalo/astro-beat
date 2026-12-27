import { isTauri } from "@tauri-apps/api/core";
import { BaseDirectory, exists, mkdir, readDir, readFile, rename, writeFile } from "@tauri-apps/plugin-fs";

export interface Files {
  list(): Promise<string[]>;
  read(path: string): Promise<Uint8Array | undefined>;
  write(path: string, data: Uint8Array): Promise<void>;
}

const baseDir = BaseDirectory.Resource;
const desktop: Files = {
  async list() {
    if (!(await exists("midi", { baseDir }))) return [];
    return (await readDir("midi", { baseDir }))
      .filter((entry) => entry.isFile && !entry.isSymlink)
      .map((entry) => entry.name);
  },
  async read(path) {
    return (await exists(path, { baseDir })) ? readFile(path, { baseDir }) : undefined;
  },
  async write(path, data) {
    if (path.startsWith("midi/")) {
      if (!(await exists("midi", { baseDir }))) await mkdir("midi", { baseDir });
      return writeFile(path, data, { baseDir, createNew: true });
    }
    await writeFile(path + ".tmp", data, { baseDir });
    await rename(path + ".tmp", path, { oldPathBaseDir: baseDir, newPathBaseDir: baseDir });
  },
};

async function browserFile(path: string, create: boolean) {
  const root = await navigator.storage.getDirectory();
  let dir = await root.getDirectoryHandle("portable", { create });
  const parts = path.split("/");
  const name = parts.pop()!;
  for (const part of parts) dir = await dir.getDirectoryHandle(part, { create });
  return dir.getFileHandle(name, { create });
}

const browser: Files = {
  async list() {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle("portable", { create: true });
    const midi = await dir.getDirectoryHandle("midi", { create: true });
    const names: string[] = [];
    for await (const entry of midi.values()) if (entry.kind === "file") names.push(entry.name);
    return names;
  },
  async read(path) {
    try {
      const file = await (await browserFile(path, false)).getFile();
      return new Uint8Array(await file.arrayBuffer());
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotFoundError") return undefined;
      throw error;
    }
  },
  async write(path, data) {
    const writer = await (await browserFile(path, true)).createWritable();
    await writer.write(data.slice());
    await writer.close();
  },
};

export const files = isTauri() ? desktop : browser;
