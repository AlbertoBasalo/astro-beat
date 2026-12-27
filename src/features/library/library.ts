import { manualTrack, type TrackReason } from "../../shared/midi/midi";
import type { Files } from "../../shared/storage/files";
import { parseLevels, type Level, type Mode } from "../../shared/audio/mix";
import { decode, type Song } from "./recents";

export const listening = {
  elegida: "Solo la elegida",
  otras: "Todas las demás",
  todas: "Todas las pistas",
  silencio: "Silenciado",
} as const satisfies Record<string, Mode>;

export type Preferences = {
  velocidad: number;
  sonido: "midi" | "piano";
  escucha: keyof typeof listening;
};
export type Recent = Settings & { archivo: string };
export type Settings = {
  mezcla?: Level[];
  pista?: number;
  nombrePista?: string;
  velocidad?: number;
  ultimoUso: string;
};

export function preferences(value: Partial<Preferences> = {}): Preferences {
  return {
    velocidad: value.velocidad === 70 || value.velocidad === 90 ? value.velocidad : 100,
    sonido: value.sonido === "piano" ? "piano" : "midi",
    escucha:
      typeof value.escucha === "string" && Object.hasOwn(listening, value.escucha)
        ? value.escucha
        : "elegida",
  };
}

export function validMidiName(name: string) {
  return /^[^\\/:*?"<>|]+\.mid$/i.test(name) && !Array.from(name).some((char) => char.charCodeAt(0) < 32);
}

function validPath(path: string) {
  return /^midi\//i.test(path) && validMidiName(path.slice(5));
}

export function parseSettings(item: Partial<Settings>): Settings {
  return {
    mezcla: parseLevels(item.mezcla),
    nombrePista: typeof item.nombrePista === "string" ? item.nombrePista : undefined,
    pista: Number.isSafeInteger(item.pista) && (item.pista ?? 0) > 0 ? item.pista : undefined,
    velocidad: [70, 90, 100].includes(item.velocidad ?? 0) ? item.velocidad : undefined,
    ultimoUso: typeof item.ultimoUso === "string" ? item.ultimoUso : "",
  };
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

export function describe(path: string) {
  return describeName(path.slice(5));
}
export function describeName(file: string) {
  const name = file.slice(0, -4);
  const split = name.lastIndexOf(".");
  const title = split > 0 ? name.slice(0, split) : name;
  const author = split > 0 ? name.slice(split + 1) : "";
  const format = (text: string) =>
    text
      .split(/[-_. ]+/)
      .filter(Boolean)
      .map((word) =>
        /^(iv|vi{0,3}|ix|jmj|omd)$/.test(word) ? word.toUpperCase() : word[0].toUpperCase() + word.slice(1),
      )
      .join(" ");
  return { title: format(title), author: format(author) };
}

export function windowTitle(path?: string) {
  if (!path) return "Astro-beat";
  return titleForName(path.slice(5));
}
export function titleForName(name: string) {
  const { title, author } = describeName(name);
  return "Astro-beat · " + (title || name.slice(0, -4)) + (author ? " — " + author : "");
}

type Candidate = { reason: TrackReason; difficulty?: number; notes?: unknown[] };

// La beta 8 guardaba practice=true también en las filas sin casilla.
export function includedInPractice(track: Candidate, level?: Level) {
  return (
    level?.practice !== false && (!track.reason || (manualTrack(track.reason) && level?.manual === true))
  );
}

export function playableOrder(tracks: Candidate[], levels?: Level[]) {
  const fragment = (i: number) => Number((tracks[i].notes?.length ?? 4) < 4);
  return tracks
    .map((_, i) => i)
    .filter((i) => includedInPractice(tracks[i], levels?.[i]))
    .sort(
      (a, b) =>
        Number(!!tracks[a].reason) - Number(!!tracks[b].reason) ||
        fragment(a) - fragment(b) ||
        (tracks[a].difficulty ?? 0) - (tracks[b].difficulty ?? 0),
    );
}

export function firstPlayable(tracks: Candidate[], saved?: number, levels?: Level[]) {
  const available = playableOrder(tracks, levels);
  return saved && available.includes(saved - 1) ? saved - 1 : (available[0] ?? -1);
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
