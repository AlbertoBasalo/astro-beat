import { expect, test } from "bun:test";
import { createMix } from "../src/mix";
import { Player } from "../src/player";
import { readMidi } from "../src/midi";

const note = (midi: number, start = 0, duration = 1) => ({ midi, start, duration });
const solo = { name: "Melodía", notes: [note(60)], reason: "" };

test("la guía conserva la melodía y la mezcla incluye acordes hasta la última nota sostenida", () => {
  const chord = { name: "Acorde", notes: [note(48, 0, 6), note(55, 1)], reason: "Notas solapadas" };
  const song = createMix([chord, solo, { ...solo, reason: "Datos inválidos" }], 1);
  expect(song.audio["Solo la elegida"]).toEqual(solo.notes);
  expect(song.audio["Todas las demás"]).toEqual(chord.notes);
  expect(song.audio["Todas las pistas"].map(n => n.midi)).toEqual([60,48,55]);
  expect(song.audio.Silenciado).toEqual([]);
  const player = new Player(song.melody, song.duration);
  player.play(0);
  player.update(3000);
  expect(player.first()).toBe(1);
  expect(player.running).toBe(true);
  expect(player.duration).toBe(6);
});

test("sin acompañamiento, las demás quedan en silencio", () => {
  const { audio } = createMix([solo], 0);
  expect(audio["Todas las demás"]).toEqual([]);
  expect(audio["Todas las pistas"]).toEqual(solo.notes);
});

test("Oxygene combina las trece pistas con notas y permite excluir KALIMBA", async () => {
  const tracks = readMidi(await Bun.file("midi/oxygen-iv.jmj-jarre.mid").arrayBuffer());
  const { audio } = createMix(tracks, 2);
  expect(tracks[2].name).toBe("KALIMBA");
  expect(audio["Todas las pistas"]).toHaveLength(tracks.flatMap(t => t.notes).length);
  const melody = new Set(tracks[2].notes);
  expect(audio["Todas las demás"].some(note => melody.has(note))).toBe(false);
  expect(audio["Todas las demás"].length + melody.size).toBe(audio["Todas las pistas"].length);
});
