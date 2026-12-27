import { expect, test } from "bun:test";
import { activity, positionAt } from "../src/features/editor/timeline";
import { Player } from "../src/shared/audio/player";

const notes = [
  { midi: 60, start: 2, duration: 2, velocity: 50 },
  { midi: 64, start: 9, duration: 1, velocity: 90 },
];

test("SC0050 alinea los tramos con el tema completo y deja los silencios vacíos", () => {
  expect([...activity(notes, 12, 12)]).toEqual([0, 0, 50, 50, 0, 0, 0, 0, 0, 90, 0, 0]);
  expect([...activity([], 0, 3)]).toEqual([0, 0, 0]);
  const chord = [...notes, { midi: 65, start: 2.5, duration: 0.01, velocity: 120 }];
  expect([...activity(chord, 12, 12)].slice(2, 4)).toEqual([120, 50]);
  expect(activity(notes, 12, 24)[18]).toBe(90);
});

test("SC0050 el barrido respeta la pausa, los límites y el reinicio", () => {
  const player = new Player([], 12);
  player.play(0);
  player.pause(5000);
  player.update(8000);
  expect(player.position).toBe(5);
  player.seek(positionAt(0.75, player.duration) - player.position, 8000);
  expect(player.position).toBe(9);
  expect(player.running).toBe(false);
  expect(positionAt(-0.1, 12)).toBe(0);
  expect(positionAt(1.1, 12)).toBe(12);
  player.reset();
  expect(player.position).toBe(0);
});
