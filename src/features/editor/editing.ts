import { firstPlayable, includedInPractice, playableOrder } from "../../shared/songs/tracks";
import { settings, type Settings } from "../../shared/songs/settings";
import { exportMidi, type Track } from "../../shared/midi/midi";
import { cycleVolume, volumeOf } from "../../shared/audio/mix";

export function editing(song: Settings, tracks: Track[], data: ArrayBuffer) {
  const levels = tracks.map((track, i) => ({
    volume: 100,
    muted: false,
    ...song.mezcla?.[i],
    practice: includedInPractice(track, song.mezcla?.[i]),
  }));
  const excluded = new Set<number>();

  let dirty = false;
  async function save(write: () => Promise<boolean>) {
    const previous = { mezcla: song.mezcla, pista: song.pista, nombrePista: song.nombrePista };
    if (song.pista && levels[song.pista - 1]?.practice === false) {
      const replacement = firstPlayable(tracks, undefined, levels);
      song.pista = replacement < 0 ? undefined : replacement + 1;
      song.nombrePista = tracks[replacement]?.name;
    }
    song.mezcla = levels.map((l) => ({ ...l }));

    let saved = false;
    try {
      saved = await write();
      if (saved) dirty = false;
      return saved;
    } finally {
      if (!saved) Object.assign(song, previous);
    }
  }
  function version(replace: boolean) {
    const kept: number[] = [];
    const bytes = excluded.size
      ? exportMidi(
          data,
          tracks,
          levels.map(() => 100),
          excluded,
          kept,
        )
      : new Uint8Array(data);
    const practice = {
      ...settings(song),
      mezcla: excluded.size ? kept.map((i) => ({ ...levels[i] })) : levels.map((l) => ({ ...l })),
    };
    if (!replace) practice.ultimoUso = "";
    if (excluded.size) {
      delete practice.pista;
      delete practice.nombrePista;
    }

    return { practice, bytes };
  }
  return {
    levels,
    excluded,
    tracks,
    save,
    version,
    get dirty() {
      return dirty;
    },
    count: () => playableOrder(tracks, levels).length,
    volume(i: number) {
      cycleVolume(levels[i]);
      dirty = true;
    },
    omit(i: number, persistent: boolean) {
      if (!excluded.delete(i)) excluded.add(i);
      if (persistent) dirty = true;
    },
    toggle(i: number) {
      const level = levels[i];
      level.practice = !level.practice;
      if (tracks[i].reason) level.manual = level.practice;
      dirty = true;
    },
    exportCopy: () => exportMidi(data, tracks, levels.map(volumeOf), excluded),
  };
}
export type Editing = ReturnType<typeof editing>;
