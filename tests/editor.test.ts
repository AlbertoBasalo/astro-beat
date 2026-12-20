import { expect, test } from "bun:test";
import { parseHistory } from "../src/library";
import { exportMidi, readMidi } from "../src/midi";
import { audible, createMix } from "../src/mix";

function midi(...parts: number[][]) {
  return new Uint8Array([
    77,84,104,100, 0,0,0,6, 0,Number(parts.length > 1), 0,parts.length, 0,100,
    ...parts.flatMap(p => [77,84,114,107, 0,0,0,p.length + 4, ...p, 0,255,47,0])
  ]).buffer;
}

const solo = [0,144,60,90, 100,60,0, 0,64,90, 100,64,0];
const chord = [20,145,60,80, 0,64,60, 100,60,0, 100,64,0];

test("SC0040 se pueden escuchar los acordes sin elegirlos para practicar", () => {
  const tracks = readMidi(midi([], chord, solo));
  expect(tracks.map(audible)).toEqual([false, true, true]);
  expect(tracks[1].reason).toBe("Notas solapadas");
  expect(tracks[1].notes[0].start).toBeCloseTo(.1);
});

test("SC0041 la mezcla guardada respeta la guía, el tiempo y los demás temas", () => {
  const tracks = readMidi(midi(solo, chord));
  const history = parseHistory([
    { archivo: "midi/a.mid", mezcla: [{ volume: 100, muted: true }, { volume: 45, muted: false }] },
    { archivo: "midi/b.mid" }
  ]);
  const mix = createMix(tracks, 0, history[0].mezcla);
  expect(mix.melody).toEqual(tracks[0].notes);
  expect(mix.audio["Solo la elegida"]).toEqual([]);
  expect(mix.audio["Todas las pistas"].map(n => n.gain)).toEqual([.45, .45]);
  const original = createMix(tracks, 0, history[1].mezcla);
  expect(original.audio["Todas las pistas"]).toHaveLength(4);
  expect(original.audio["Todas las pistas"][0].gain).toBeUndefined();
  expect(createMix(tracks, 0, [{volume: 0, muted: false}, {volume: 0, muted: false}]).duration)
    .toBe(original.duration);
});

test("SC0042 la copia conserva el tempo de una pista excluida y el estado implícito", () => {
  const source = midi([0,255,81,3,15,66,64, ...chord], solo);
  const bytes = source.slice(0);
  const tracks = readMidi(source);
  const copy = readMidi(exportMidi(source, tracks, [100, 50], new Set([0])).buffer);
  expect(source).toEqual(bytes);
  expect(copy[0].notes).toEqual([]);
  expect(copy[1].notes).toEqual(tracks[1].notes.map(n => ({...n, velocity: 45})));
  expect(copy[1].notes[1].start).toBe(1);
});

test("SC0042 excluye un canal de formato 0 sin desplazar las notas siguientes", () => {
  const source = midi([...chord, 0,192,42, ...solo]);
  const tracks = readMidi(source);
  const copy = readMidi(exportMidi(source, tracks, [100,100], new Set([1])).buffer);
  expect(copy).toHaveLength(1);
  expect(copy[0].notes).toEqual(tracks[0].notes);
  expect(copy[0].notes[0].program).toBe(42);
  expect(() => exportMidi(source, tracks, [0,0], new Set())).toThrow("al menos una pista");
});
