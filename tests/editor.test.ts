import { expect, test } from "bun:test";
import { Library, parseHistory } from "../src/features/library/library";
import { firstPlayable, playableOrder } from "../src/shared/songs/tracks";
import { exportMidi, Practice, readMidi } from "../src/shared/midi/midi";
import { audible, createMix, cycleVolume, inPreview, previewNotes, volumeOf } from "../src/shared/audio/mix";
import { Player } from "../src/shared/audio/player";
import { storageError } from "../src/shared/storage/storage-error";
import { openMidi } from "../src/app/opening";
import { catalogEntries } from "../src/shared/songs/catalog";
import { editing } from "../src/features/editor/editing";
import { preview } from "../src/features/editor/preview";

function midi(...parts: number[][]) {
  return new Uint8Array([
    77,
    84,
    104,
    100,
    0,
    0,
    0,
    6,
    0,
    Number(parts.length > 1),
    0,
    parts.length,
    0,
    100,
    ...parts.flatMap((p) => [77, 84, 114, 107, 0, 0, 0, p.length + 4, ...p, 0, 255, 47, 0]),
  ]).buffer;
}

const solo = [0, 144, 60, 90, 100, 60, 0, 0, 64, 90, 100, 64, 0];
const chord = [20, 145, 60, 80, 0, 64, 60, 100, 60, 0, 100, 64, 0];

test("SC0053 el volumen recorre cinco niveles sin modificar la práctica", () => {
  const tracks = readMidi(midi(solo));
  const level = { volume: 100, muted: false, practice: true };
  for (const percent of [0, 25, 50, 75, 100]) {
    cycleVolume(level);
    expect(volumeOf(level)).toBe(percent);
    expect(level.practice).toBe(true);
    const notes = previewNotes(tracks, [level], new Set(), -1);
    expect(notes).toHaveLength(percent ? 2 : 0);
    if (percent) expect(notes[0].gain ?? 1).toBe(percent / 100);
  }
});

test("SC0051 conserva niveles anteriores y el primer toque avanza al siguiente tramo", () => {
  const [song] = parseHistory([
    {
      archivo: "midi/a.mid",
      mezcla: [
        { volume: 45, muted: false },
        { volume: 80, muted: true },
      ],
    },
  ]);
  const levels = song.mezcla!;
  expect(levels.map(volumeOf)).toEqual([45, 0]);
  levels.forEach(cycleVolume);
  expect(levels.map(volumeOf)).toEqual([50, 25]);
  expect(levels[1].muted).toBe(false);
});

test("SC0048 S0024R1 la elección manual habilita acordes y percusión sin alterar mezclas antiguas", () => {
  const practice = new Practice();
  const tracks = (practice.tracks = readMidi(midi([], chord, [0, 153, 36, 90, 100, 36, 0])));
  const legacy = tracks.map(() => ({ volume: 100, muted: false, practice: true }));
  expect(playableOrder(tracks, legacy)).toEqual([]);
  const [song] = parseHistory([
    { archivo: "midi/test.mid", pista: 3, mezcla: legacy.map((level) => ({ ...level, manual: true })) },
  ]);
  expect(playableOrder(tracks, song.mezcla)).toEqual([1, 2]);
  expect(firstPlayable(tracks, song.pista, song.mezcla)).toBe(2);
  practice.select(1);
  expect(practice.melody.map((n) => n.midi)).toEqual([60, 64]);
  practice.select(2);
  expect(practice.melody[0].channel).toBe(9);
  practice.select(0);
  expect(practice.selected).toBe(2);
});

test("SC0049 S0024R2 sigue notas contenidas, pausas, saltos y silencios", () => {
  const notes = [
    { midi: 60, start: 1, duration: 5 },
    { midi: 64, start: 1, duration: 1 },
    { midi: 67, start: 8, duration: 1 },
  ];
  const player = new Player(notes);
  player.play(0);
  for (const [time, active] of [
    [0, false],
    [1, true],
    [3, true],
    [6, false],
    [8, true],
    [2, true],
  ] as const) {
    player.seek(time - player.position, 0);
    expect(player.sounding(notes)).toBe(active);
  }
  player.pause(0);
  expect(player.sounding(notes)).toBe(false);
  const levels = [
    { volume: 100, muted: true },
    { volume: 0, muted: false },
    { volume: 80, muted: false },
  ];
  const excluded = new Set([2]);
  const rows = (solo: number) => levels.map((level, i) => inPreview(level, i, excluded, solo));
  expect(rows(-1)).toEqual([false, false, false]);
  expect(rows(0)).toEqual([true, false, false]);
  expect(rows(1)).toEqual([false, false, false]);
  excluded.clear();
  expect(rows(-1)).toEqual([false, false, true]);
});

test("SC0040 se pueden escuchar los acordes sin elegirlos para practicar", () => {
  const tracks = readMidi(midi([], chord, solo));
  expect(tracks.map(audible)).toEqual([false, true, true]);
  expect(tracks[1].reason).toBe("overlap");
  expect(tracks[1].notes[0].start).toBeCloseTo(0.1);
});

test("SC0041 la mezcla guardada respeta la guía, el tiempo y los demás temas", () => {
  const tracks = readMidi(midi(solo, chord));
  const history = parseHistory([
    {
      archivo: "midi/a.mid",
      mezcla: [
        { volume: 100, muted: true },
        { volume: 45, muted: false },
      ],
    },
    { archivo: "midi/b.mid" },
  ]);
  const mix = createMix(tracks, 0, history[0].mezcla);
  expect(mix.melody).toEqual(tracks[0].notes);
  expect(mix.audio["Solo la elegida"]).toEqual([]);
  expect(mix.audio["Todas las pistas"].map((n) => n.gain)).toEqual([0.45, 0.45]);
  const original = createMix(tracks, 0, history[1].mezcla);
  expect(original.audio["Todas las pistas"]).toHaveLength(4);
  expect(original.audio["Todas las pistas"][0].gain).toBeUndefined();
  expect(
    createMix(tracks, 0, [
      { volume: 0, muted: false },
      { volume: 0, muted: false },
    ]).duration,
  ).toBe(original.duration);
});

test("SC0042 la copia conserva el tempo de una pista excluida y el estado implícito", () => {
  const source = midi([0, 255, 81, 3, 15, 66, 64, ...chord], solo);
  const bytes = source.slice(0);
  const tracks = readMidi(source);
  const copy = readMidi(exportMidi(source, tracks, [100, 50], new Set([0])).buffer);
  expect(source).toEqual(bytes);
  expect(copy[0].notes).toEqual([]);
  expect(copy[1].notes).toEqual(tracks[1].notes.map((n) => ({ ...n, velocity: 45 })));
  expect(copy[1].notes[1].start).toBe(1);
});

test("SC0042 excluye un canal de formato 0 sin desplazar las notas siguientes", () => {
  const source = midi([...chord, 0, 192, 42, ...solo]);
  const tracks = readMidi(source);
  const copy = readMidi(exportMidi(source, tracks, [100, 100], new Set([1])).buffer);
  expect(copy).toHaveLength(1);
  expect(copy[0].notes).toEqual(tracks[0].notes);
  expect(copy[0].notes[0].program).toBe(42);
  expect(() => exportMidi(source, tracks, [0, 0], new Set())).toThrow("al menos una pista");
});

test("SC0043 excluir retira el sonido de la mezcla y permite recuperar el volumen", () => {
  const tracks = readMidi(midi(solo, chord));
  const levels = [
    { volume: 100, muted: false },
    { volume: 45, muted: false },
  ];
  const excluded = new Set([1]);
  expect(previewNotes(tracks, levels, excluded, -1)).toEqual(tracks[0].notes);
  expect(previewNotes(tracks, levels, excluded, 1).map((n) => n.gain)).toEqual([0.45, 0.45]);
  excluded.clear();
  expect(previewNotes(tracks, levels, excluded, -1)).toHaveLength(4);
  expect(levels[1].volume).toBe(45);
});

test("SC0044 el selector respeta la selección guardada sin cambiar el acompañamiento", () => {
  const tracks = readMidi(midi(solo, chord, solo));
  const [song] = parseHistory([
    {
      archivo: "midi/a.mid",
      pista: 1,
      mezcla: [{ practice: false }, { practice: true }, { volume: 100, muted: false }],
    },
  ]);
  expect(playableOrder(tracks, song.mezcla)).toEqual([2]);
  expect(firstPlayable(tracks, song.pista, song.mezcla)).toBe(2);
  expect(createMix(tracks, 2, song.mezcla)).toEqual(createMix(tracks, 2));
  expect(previewNotes(tracks, song.mezcla!, new Set(), -1)).toHaveLength(6);
  song.mezcla![0].practice = true;
  expect(playableOrder(tracks, song.mezcla)).toEqual([0, 2]);
});

test("SC0045 no se recupera la última pista si todas están desmarcadas", () => {
  const tracks = readMidi(midi(solo, chord));
  const levels = [{ volume: 100, muted: false, practice: false }];
  expect(firstPlayable(tracks, 1, levels)).toBe(-1);
  levels[0].practice = true;
  expect(firstPlayable(tracks, 1, levels)).toBe(0);
});

test("SC0060 SC0061 distingue los errores del puente y conserva la causa", () => {
  expect(storageError("Conflicto externo").code).toBe("conflict");
  expect(storageError("Pendiente de sincronización").code).toBe("pending");
  const cause = Error("Conflicto de permisos");
  expect(storageError(cause).code).toBe("other");
  expect(storageError(cause).cause).toBe(cause);
});

test("SC0033 conserva la descarga sin pista compatible", async () => {
  const saved = new Map<string, Uint8Array>();
  const files = {
    read: async (p: string) => saved.get(p),
    list: async () => [],
    write: async (p: string, b: Uint8Array) => {
      saved.set(p, b);
    },
  };
  const result = await openMidi(
    {
      library: new Library(files, () => {}),
      files,
      choose: () => "cancel",
      download: async () => new File([midi(chord)], "a.mid"),
    },
    catalogEntries()[0],
  );
  expect(result.kind).toBe("problem");
  expect(saved.has("midi/a.mid")).toBeTrue();
});

test("SC0041 SC0044 se reintenta la mezcla y sin selección se abre el editor", async () => {
  const data = midi(solo);
  let blocked = true;
  const files = {
    list: async () => [],
    read: async () => new Uint8Array(data),
    write: async () => {
      if (blocked) throw Error("solo lectura");
    },
  };
  const library = new Library(files, () => {});
  const song = library.touch("midi/a.mid");
  song.pista = 1;
  const state = editing(song, readMidi(data), data);
  state.toggle(0);
  expect(await state.save(() => library.saveHistory())).toBeFalse();
  expect(song.pista).toBe(1);
  expect(song.mezcla).toBeUndefined();
  expect(state.dirty).toBeTrue();
  blocked = false;
  expect(await state.save(() => library.saveHistory())).toBeTrue();
  expect(
    (
      await openMidi(
        {
          library,
          files,
          choose: () => "cancel",
          download: async () => {
            throw Error();
          },
        },
        song,
      )
    ).kind,
  ).toBe("edit");
});
test("SC0040 SC0050 Solo, salto en pausa, detener y cierre con audio pendiente", async () => {
  const data = midi(solo, chord);
  const state = editing({ ultimoUso: "" }, readMidi(data), data);
  let timers = 0,
    sounds = 0;
  const audio = {
    enable: async () => {},
    stop() {},
    schedule() {},
    sync() {
      sounds++;
    },
  };
  const p = preview(
    state,
    audio,
    () => {},
    () => {},
    {
      now: () => 0,
      every: () => {
        timers++;
        return () => {
          timers--;
        };
      },
    },
  );
  await p.listen(1);
  expect([p.solo, timers, sounds]).toEqual([1, 1, 1]);
  p.stop();
  p.jump(0.2);
  expect(p.player.position).toBeCloseTo(0.2);
  expect(p.player.running).toBeFalse();
  p.halt();
  expect(p.player.position).toBe(0);
  let resume!: () => void;
  audio.enable = () =>
    new Promise<void>((resolve) => {
      resume = resolve;
    });
  const pending = p.listen(-1);
  p.stop();
  resume();
  await pending;
  expect([sounds, timers]).toEqual([1, 0]);
});
test("SC0058 exclusiones, niveles de versión y exportación con una sola atenuación", () => {
  for (const data of [midi(solo, chord), midi([...solo, ...chord])]) {
    const snapshot = data.slice(0);
    const state = editing({ ultimoUso: "" }, readMidi(data), data);
    state.omit(0, true);
    state.levels[1].volume = 50;
    const { bytes, practice } = state.version(false);
    expect(practice.mezcla.map(volumeOf)).toEqual([50]);
    expect(readMidi(bytes.slice().buffer)[0].notes[0].velocity).toBe(80);
    expect(readMidi(state.exportCopy().slice().buffer)[0].notes[0].velocity).toBe(40);
    expect(data).toEqual(snapshot);
  }
});
