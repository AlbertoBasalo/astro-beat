import type { Files } from "./files";
import type { Mode } from "./mix";
import { decode, type Song } from "./recents";

export const listening = {
  elegida: "Solo la elegida",
  otras: "Todas las demás",
  todas: "Todas las pistas",
  silencio: "Silenciado"
} as const satisfies Record<string, Mode>;

export type Preferences = {
  velocidad: number;
  sonido: "midi" | "piano";
  escucha: keyof typeof listening;
};
export type Recent = { archivo: string; pista?: number; velocidad?: number; ultimoUso: string };

export function preferences(value: Partial<Preferences> = {}): Preferences {
  return {
    velocidad: value.velocidad === 70 || value.velocidad === 90 ? value.velocidad : 100,
    sonido: value.sonido === "piano" ? "piano" : "midi",
    escucha: typeof value.escucha === "string" && Object.hasOwn(listening, value.escucha) ? value.escucha : "elegida"
  };
}

function validPath(path: string) {
  return /^midi\/[^\\/:*?"<>|\x00-\x1f]+\.mid$/.test(path) && !path.includes("\n");
}

export function parseHistory(value: unknown): Recent[] {
  if (!Array.isArray(value)) throw Error("Historial inválido");
  return value.slice(0, 8).map(item => {
    if (typeof item?.archivo !== "string" || !validPath(item.archivo)) throw Error("Ruta inválida");
    return {
      archivo: item.archivo,
      pista: Number.isSafeInteger(item.pista) && item.pista > 0 ? item.pista : undefined,
      velocidad: [70,90,100].includes(item.velocidad) ? item.velocidad : undefined,
      ultimoUso: typeof item.ultimoUso === "string" ? item.ultimoUso : ""
    };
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
  private blocked = new Set<string>();

  constructor(private files: Files, private warn: () => void) {}

  private async load(path: string, apply: (data: unknown) => void, init: () => Promise<void>) {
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
    await this.load("config.json", value => {
      if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Configuración inválida");
      this.config = preferences(value);
    }, () => this.saveConfig());
    await this.load("temas.json", value => {
      this.songs = parseHistory(value);
    }, async () => {
      for (const old of await legacy()) {
        const archivo = await importMidi(this.files, old.name, new Uint8Array(decode(old)));
        this.songs.push({ archivo, ultimoUso: "" });
      }
      await this.saveHistory();
    });
  }

  touch(archivo: string, date = new Date()) {
    const song = this.songs.find(s => s.archivo === archivo) ?? { archivo, ultimoUso: "" };
    song.ultimoUso = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map(value => String(value).padStart(2, "0")).join("-");
    this.songs = [song, ...this.songs.filter(s => s.archivo !== archivo)].slice(0, 8);
    return song;
  }

  private save(path: string, value: unknown) {
    if (this.blocked.has(path)) {
      this.warn();
      return Promise.resolve();
    }
    const bytes = new TextEncoder().encode(JSON.stringify(value, null, 2) + "\n");
    this.pending = this.pending.then(() => this.files.write(path, bytes)).catch(this.warn);
    return this.pending;
  }

  saveConfig() { return this.save("config.json", this.config); }
  saveHistory() { return this.save("temas.json", this.songs); }
}
