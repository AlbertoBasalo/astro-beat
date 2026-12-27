import { expect, test } from "bun:test";
import { keyboard, Player } from "../src/shared/audio/player";

const notes = [
  { midi: 60, start: 0, duration: 1 },
  { midi: 61, start: 1, duration: 1 },
  { midi: 72, start: 3, duration: 1 },
];

test("velocidad, pausa y reinicio conservan la referencia temporal", () => {
  const p = new Player(notes);
  p.speed(0.7, 0);
  p.play(100);
  p.pause(2100);
  expect(p.position).toBeCloseTo(1.4);
  expect(p.first()).toBe(1);
  p.update(6000);
  expect(p.position).toBeCloseTo(1.4);
  p.play(6100);
  p.speed(1, 7100);
  expect(p.position).toBeCloseTo(2.1);
  p.update(8100);
  expect(p.position).toBeCloseTo(3.1);
  expect(p.first()).toBe(2);
  p.reset();
  expect(p.position).toBe(0);
  expect(p.running).toBeFalse();
});

test("el final detiene el reloj y permite repetir", () => {
  const p = new Player(notes);
  p.play(0);
  p.update(5000);
  expect(p.position).toBe(4);
  expect(p.first()).toBe(3);
  expect(p.running).toBeFalse();
  p.play(6000);
  expect(p.position).toBe(0);
  expect(p.running).toBeTrue();
});

test("las negras quedan entre las blancas y cada octava ocupa siete blancas", () => {
  const { keys, whites } = keyboard(notes);
  expect(whites).toBe(14);
  expect(keys.get(60)).toEqual({ center: 0.5, black: false });
  expect(keys.get(61)).toEqual({ center: 1, black: true });
  expect(keys.get(62)?.center).toBe(1.5);
  expect(keys.get(72)?.center).toBe(7.5);
  const full = keyboard([0, 127].map((midi) => ({ midi, start: 0, duration: 1 })));
  expect(full.keys.size).toBe(128);
  expect(full.keys.get(127)?.center).toBe(full.whites - 0.5);
});

test("los saltos conservan el reloj y respetan ambos extremos", () => {
  const p = new Player([{ midi: 60, start: 0, duration: 12 }]);
  p.seek(5, 0);
  expect(p.running).toBe(false);
  p.play(0);
  p.seek(-5, 1000);
  p.update(2000);
  expect(p.position).toBe(2);
  p.seek(-5, 2000);
  expect(p.position).toBe(0);
  expect(p.running).toBe(true);
  p.seek(20, 2000);
  expect(p.position).toBe(12);
  expect(p.running).toBe(false);
});
