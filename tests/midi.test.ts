import { expect, test } from "bun:test";
import { Practice, readMidi, validate } from "../src/midi";
import { createMix } from "../src/mix";
import { firstPlayable, playableOrder } from "../src/library";

function midi(...tracks: number[][]) {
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
    Number(tracks.length > 1),
    0,
    tracks.length,
    0,
    100,
    ...tracks.flatMap((track) => [77, 84, 114, 107, 0, 0, 0, track.length + 4, ...track, 0, 255, 47, 0]),
  ]).buffer;
}

const melody = [0, 144, 60, 90, 100, 60, 0, 0, 64, 90, 100, 64, 0];
const chord = [0, 144, 60, 90, 0, 64, 90, 1, 60, 0, 100, 64, 0];

test("selección única, notas contiguas y cambio de tempo dentro de una nota", async () => {
  const practice = new Practice();
  const data = midi([50, 255, 81, 3, 15, 66, 64], [0, 255, 3, 2, 65, 66, ...melody], melody);
  await practice.open(new File([data], "tema.mid"));
  expect(practice.tracks.map((t) => t.name)).toEqual(["", "AB", ""]);
  practice.select(1);
  expect(practice.melody).toEqual([
    { midi: 60, channel: 0, velocity: 90, program: 0, start: 0, duration: 0.75 },
    { midi: 64, channel: 0, velocity: 90, program: 0, start: 0.75, duration: 1 },
  ]);
  practice.select(2);
  expect(practice.selected).toBe(2);
  practice.select(0);
  expect(practice.selected).toBe(2);
});

test("distingue pistas vacías, acordes y notas inválidas", () => {
  expect(
    readMidi(midi([], chord, [0, 144, 60, 90, 0, 60, 0], [0, 144, 60, 90])).map((t) => t.reason),
  ).toEqual(["Sin notas", "Notas solapadas", "Datos inválidos", "Datos inválidos"]);
  for (const [start, duration] of [
    [-1, 1],
    [NaN, 1],
    [0, Infinity],
    [0, -1],
  ])
    expect(validate([{ midi: 60, start, duration }])).toBe("Datos inválidos");
});

test("ajusta hasta 70 ms en la guía y conserva el audio y la percusión", () => {
  const legato = (ticks: number) => [0, 144, 60, 90, 100 - ticks, 64, 90, ticks, 60, 0, 100, 64, 0];
  const tracks = readMidi(
    midi(
      legato(1),
      legato(14),
      legato(15),
      [0, 153, 36, 90, 10, 36, 0],
      [0, 193, 126, 0, 145, 60, 90, 10, 60, 0],
    ),
  );
  expect(playableOrder(tracks)).toEqual([0, 1]);
  const mix = createMix(tracks, 1);
  expect(mix.melody[0].duration).toBeCloseTo(0.43);
  expect(mix.audio["Solo la elegida"][0].duration).toBeCloseTo(0.5);
  expect(mix.audio["Todas las demás"]).toContain(tracks[3].notes[0]);
  expect(mix.audio["Todas las pistas"]).toContain(tracks[4].notes[0]);
});

test("prioriza pasos lentos y cercanos, salvo elección guardada", () => {
  const line = (step: number, time: number) =>
    [60, 60 + step, 60, 60 + step].flatMap((key) => [0, 144, key, 90, time, key, 0]);
  const tracks = readMidi(midi(line(12, 100), line(2, 20), line(2, 100), melody));
  expect(playableOrder(tracks)).toEqual([2, 0, 1, 3]);
  expect(firstPlayable(tracks)).toBe(2);
  expect(firstPlayable(tracks, 2)).toBe(1);
});

test("cancelar y fallar conservan la selección, otro MIDI la limpia", async () => {
  const practice = new Practice();
  await practice.open(new File([midi(melody)], "uno.mid"));
  practice.select(0);
  await practice.open();
  expect(practice.selected).toBe(0);
  for (const bytes of ["basura", midi(melody).slice(0, -1)]) {
    await expect(practice.open(new File([bytes], "error.mid"))).rejects.toThrow();
    expect(practice.file).toBe("uno.mid");
    expect(practice.melody.length).toBe(2);
  }
  await practice.open(new File([midi([], chord)], "dos.mid"));
  expect(practice.file).toBe("dos.mid");
  expect(practice.tracks.length).toBe(2);
  expect(practice.selected).toBeNull();
  expect(practice.melody).toEqual([]);
});

test("el programa se aplica por canal al atacar cada nota, incluso en el mismo tick", () => {
  const tracks = readMidi(
    midi([
      0, 192, 35, 0, 144, 60, 70, 0, 192, 108, 0, 144, 64, 100, 0, 153, 38, 95, 10, 137, 38, 0, 10, 128, 60,
      0, 0, 128, 64, 0,
    ]),
  );
  expect(tracks.flatMap((track) => track.notes).map((n) => [n.channel, n.program, n.velocity])).toEqual([
    [0, 35, 70],
    [0, 108, 100],
    [9, 0, 95],
  ]);
});

test("los cambios de programa se comparten entre pistas del mismo canal", () => {
  const tracks = readMidi(midi([10, 192, 48], melody));
  expect(tracks[1].notes.map((n) => n.program)).toEqual([0, 48]);
});

test("Oxygene conserva bajo, kalimba y canal de percusión", async () => {
  const tracks = readMidi(await Bun.file("midi/oxygen-iv.jmj-jarre.mid").arrayBuffer());
  expect(tracks[1].notes[0].program).toBe(35);
  expect(tracks[2].notes[0].program).toBe(108);
  expect(tracks[9].notes.every((note) => note.channel === 9)).toBe(true);
});

test("SC0036 S0017R1 separa canales y conserva el audio y el tempo del formato 0", () => {
  const tracks = readMidi(
    midi([
      0, 255, 81, 3, 15, 66, 64, 0, 153, 36, 95, 0, 193, 48, 0, 145, 60, 80, 20, 137, 36, 0, 75, 145, 62, 70,
      5, 129, 60, 0, 95, 129, 62, 0,
    ]),
  );
  expect(tracks.map((t) => t.name)).toEqual(["Canal 2", "Canal 10"]);
  expect(playableOrder(tracks)).toEqual([0]);
  const mix = createMix(tracks, 0);
  expect(mix.melody[0].duration).toBeCloseTo(0.95);
  expect(mix.audio["Solo la elegida"][0]).toMatchObject({ duration: 1, program: 48, velocity: 80 });
  expect(mix.audio["Todas las demás"]).toEqual(tracks[1].notes);
  expect(mix.audio["Todas las pistas"]).toHaveLength(3);
});

test("S0017R2 conserva la pista original de un canal y las de formato 1", () => {
  const named = [0, 255, 3, 1, 65, ...melody];
  expect(readMidi(midi(named)).map((t) => t.name)).toEqual(["A"]);
  const mixed = [0, 153, 36, 80, 10, 36, 0, ...named];
  expect(readMidi(midi(mixed, melody)).map((t) => t.name)).toEqual(["A", ""]);
});

test("SC0036 un reataque ambiguo solo excluye su propio canal", () => {
  const tracks = readMidi(midi([0, 145, 65, 90, 5, 65, 90, 5, 65, 0, ...melody]));
  expect(tracks.map((t) => t.reason)).toEqual(["", "Notas solapadas"]);
});
