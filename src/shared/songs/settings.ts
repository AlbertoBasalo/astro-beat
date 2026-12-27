import { parseLevels, type Level, type Mode } from "../audio/mix";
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

export function parseSettings(item: Partial<Settings>): Settings {
  return {
    mezcla: parseLevels(item.mezcla),
    nombrePista: typeof item.nombrePista === "string" ? item.nombrePista : undefined,
    pista: Number.isSafeInteger(item.pista) && (item.pista ?? 0) > 0 ? item.pista : undefined,
    velocidad: [70, 90, 100].includes(item.velocidad ?? 0) ? item.velocidad : undefined,
    ultimoUso: typeof item.ultimoUso === "string" ? item.ultimoUso : "",
  };
}
export function settings(song: Settings) {
  const { mezcla, nombrePista, pista, velocidad, ultimoUso } = song;
  return { mezcla, nombrePista, pista, velocidad, ultimoUso };
}
