import { reasonLabel } from "../../shared/midi/midi";
import { manualTrack, type Track } from "../../shared/midi/midi";
import type { Player } from "../../shared/audio/player";

export function trackLabel(tracks: Track[], index: number) {
  const { name, notes, difficulty = 0 } = tracks[index];
  const duplicate = tracks.some(
    (t, i) => i !== index && (!t.reason || manualTrack(t.reason)) && t.name === name,
  );
  const title = !name ? "Pista " + (index + 1) : duplicate ? name + " · " + (index + 1) : name;
  const [dot, level] = tracks[index].reason
    ? ["🔵", reasonLabel[tracks[index].reason]]
    : difficulty < 5
      ? ["🟢", "Fácil"]
      : difficulty < 8
        ? ["🟡", "Media"]
        : ["🟠", "Difícil"];
  const count = notes.length + (notes.length === 1 ? " nota" : " notas");
  return { title, dot, level, count };
}

export function trackWait(track: Track, player: Player) {
  const notes = track.guide ?? track.notes;
  const next = notes[player.first(notes)];
  if (!next) return "Fin";
  const remaining = (next.start - player.position) / player.rate;
  if (remaining <= 1e-9) return "Ahora";
  return "En " + Math.ceil(remaining - 1e-9) + " s";
}

export function entryCue(player: Player) {
  const i = player.first();
  const next = player.notes[i];
  if (!next) return { text: "Fin de pista", light: 0 };
  const previous = player.notes[i - 1];
  const end = previous ? previous.start + previous.duration : 0;
  const remaining = (next.start - player.position) / player.rate;
  if (remaining <= 0 || next.start - end < 3 * player.rate - 1e-9) return { text: "", light: 0 };
  const seconds = Math.ceil(remaining - 1e-9) || 1;
  if (seconds > 3) return { text: String(seconds), light: 0 };
  const pulse = (1 - Math.cos(remaining * 2 * Math.PI)) / 2;
  return { text: String(seconds), light: (4 - seconds + pulse) / 4 };
}
