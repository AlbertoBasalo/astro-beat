import { test, expect } from "bun:test";
import { Cadence } from "../src/features/practice/cadence";

test("mide intervalos entre fotogramas y la racha más larga bajo 55 fps", () => {
  const meter = new Cadence();
  meter.sample(0);
  let start = 0;
  for (const fps of [60, 30, 50, 55, 40]) {
    for (let frame = 1; frame <= fps; frame++) meter.sample(start + (1000 * frame) / fps);
    start += 1000;
    expect(meter.fps).toBe(fps);
  }
  expect(meter.longest).toBe(2000);
});

test("la pausa conserva el resultado y excluye el tiempo detenido", () => {
  const meter = new Cadence();
  meter.sample(0);
  meter.sample(1000);
  meter.pause();
  expect(meter.fps).toBe(1);
  meter.sample(9000);
  meter.sample(10000);
  expect(meter.longest).toBe(1000);
});
