import type { Files } from "../../shared/storage/files";
import { decode, type Song } from "./recents";
import { preferences, type Recent, parseSettings } from "../../shared/songs/settings";
import { validMidiName } from "../../shared/songs/names";
function validPath(path: string) {
  return /^midi\//i.test(path) && validMidiName(path.slice(5));
}

export function parseHistory(value: unknown): Recent[] {
  if (!Array.isArray(value)) throw Error("Historial inválido");
  return value.map((item) => {
    if (typeof item?.archivo !== "string" || !validPath(item.archivo)) throw Error("Ruta inválida");
    return { archivo: item.archivo, ...parseSettings(item) };
  });
}

export async function importMidi(files: Files, name: string, data: Uint8Array) {
  const stem = name.replace(/\.mid$/i, "");
  for (let n = 1; n <= 1000; n++) {
    const path = "midi/" + stem + (n === 1 ? "" : "-" + n) + ".mid";
    if (!validPath(path)) throw Error("Nombre inválido");
    const previous = await files.read(path);
    if (!previous) {
      await files.write(path, data);
      return path;
    }
    if (previous.length === data.length && previous.every((byte, i) => data[i] === byte)) return path;
  }
  throw Error("Demasiados archivos homónimos");
}

export class Library {
  config = preferences();
  songs: Recent[] = [];
  private pending = Promise.resolve();
  flush() {
    return this.pending;
  }
  private blocked = new Set<string>();

  constructor(
    private files: Files,
    private warn: () => void,
  ) {}

  private async load(path: string, apply: (data: unknown) => void, init: () => Promise<unknown>) {
    try {
      const bytes = await this.files.read(path);
      if (bytes) apply(JSON.parse(new TextDecoder().decode(bytes)));
      else await init();
    } catch {
      // Conservar un fichero dañado para permitir su recuperación manual.
      this.blocked.add(path);
      this.warn();
    }
  }

  async init(legacy: () => Promise<Song[]>) {
    await this.load(
      "config.json",
      (value) => {
        if (!value || typeof value !== "object" || Array.isArray(value))
          throw Error("Configuración inválida");
        this.config = preferences(value);
      },
      () => this.saveConfig(),
    );
    await this.load(
      "temas.json",
      (value) => {
        this.songs = parseHistory(value);
      },
      async () => {
        for (const old of await legacy()) {
          const archivo = await importMidi(this.files, old.name, new Uint8Array(decode(old)));
          this.songs.push({ archivo, ultimoUso: "" });
        }
        await this.saveHistory();
      },
    );
  }

  async catalog(): Promise<Recent[]> {
    const entries = new Set((await this.files.list()).map((name) => "midi/" + name).filter(validPath));
    const known = this.songs.filter((song) => entries.delete(song.archivo));
    const fresh = [...entries].sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
    return [...known, ...fresh.map((archivo) => ({ archivo, ultimoUso: "" }))];
  }

  touch(archivo: string, date = new Date()) {
    const song = this.songs.find((s) => s.archivo === archivo) ?? { archivo, ultimoUso: "" };
    song.ultimoUso = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map((value) => String(value).padStart(2, "0"))
      .join("-");
    this.songs = [song, ...this.songs.filter((s) => s.archivo !== archivo)];
    return song;
  }

  private save(path: string, value: unknown) {
    if (this.blocked.has(path)) {
      this.warn();
      return Promise.resolve(false);
    }
    const bytes = new TextEncoder().encode(JSON.stringify(value, null, 2) + "\n");
    const saved = this.pending.then(() => this.files.write(path, bytes));
    this.pending = saved.catch(this.warn);
    return saved.then(
      () => true,
      () => false,
    );
  }

  saveConfig() {
    return this.save("config.json", this.config);
  }
  saveHistory(savePersonal?: () => Promise<void>) {
    if (savePersonal) {
      const saved = this.pending.then(savePersonal);
      this.pending = saved.catch(this.warn);
      return saved.then(
        () => true,
        () => false,
      );
    }
    return this.save("temas.json", this.songs);
  }
}
