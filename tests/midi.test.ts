import { expect, test } from "bun:test";
import { Practice, readMidi, validate } from "../src/midi";

function midi(...tracks: number[][]) {
  return new Uint8Array([
    77,84,104,100, 0,0,0,6, 0,Number(tracks.length > 1), 0,tracks.length, 0,100,
    ...tracks.flatMap(track => [77,84,114,107, 0,0,0,track.length+4, ...track, 0,255,47,0])
  ]).buffer;
}

const melody = [0,144,60,90, 100,60,0, 0,64,90, 100,64,0];
const chord = [0,144,60,90, 99,64,90, 1,60,0, 100,64,0];

test("selección única, notas contiguas y cambio de tempo dentro de una nota", async () => {
  const practice = new Practice();
  const data = midi([50,255,81,3,15,66,64], [0,255,3,2,65,66,...melody], melody);
  await practice.open(new File([data], "tema.mid"));
  expect(practice.tracks.map(t => t.name)).toEqual(["","AB",""]);
  practice.select(1);
  expect(practice.melody).toEqual([
    { midi: 60, channel: 0, velocity: 90, program: 0, start: 0, duration: 0.75 },
    { midi: 64, channel: 0, velocity: 90, program: 0, start: 0.75, duration: 1 }
  ]);
  practice.select(2);
  expect(practice.selected).toBe(2);
  practice.select(0);
  expect(practice.selected).toBe(2);
});

test("distingue pistas vacías, solapamiento de un tick y notas inválidas", () => {
  expect(readMidi(midi([], chord, [0,144,60,90,0,60,0], [0,144,60,90]))
    .map(t => t.reason)).toEqual(["Sin notas","Notas solapadas","Datos inválidos","Datos inválidos"]);
  for (const [start,duration] of [[-1,1],[NaN,1],[0,Infinity],[0,-1]])
    expect(validate([{ midi: 60, start, duration }])).toBe("Datos inválidos");
});

test("cancelar y fallar conservan la selección, otro MIDI la limpia", async () => {
  const practice = new Practice();
  await practice.open(new File([midi(melody)], "uno.mid"));
  practice.select(0);
  await practice.open();
  expect(practice.selected).toBe(0);
  for (const bytes of ["basura",midi(melody).slice(0,-1)]) {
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
  const [track] = readMidi(midi([
    0,192,35, 0,144,60,70, 0,192,108, 0,144,64,100,
    0,153,38,95, 10,137,38,0, 10,128,60,0, 0,128,64,0
  ]));
  expect(track.notes.map(n => [n.channel, n.program, n.velocity])).toEqual([
    [0,35,70], [0,108,100], [9,0,95]
  ]);
});

test("los cambios de programa se comparten entre pistas del mismo canal", () => {
  const tracks = readMidi(midi([10,192,48], melody));
  expect(tracks[1].notes.map(n => n.program)).toEqual([0,48]);
});

test("Oxygene conserva bajo, kalimba y canal de percusión", async () => {
  const tracks = readMidi(await Bun.file("midi/oxygen-iv.jmj-jarre.mid").arrayBuffer());
  expect(tracks[1].notes[0].program).toBe(35);
  expect(tracks[2].notes[0].program).toBe(108);
  expect(tracks[9].notes.every(note => note.channel === 9)).toBe(true);
});
