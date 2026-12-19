import { expect, test } from "bun:test";
import { entryCue, trackLabel } from "../src/indicators";
import { Player } from "../src/player";

const note = (start: number) => ({ start, duration: 1, midi: 60 });

test("distingue duplicados y pistas anónimas sin numerar nombres únicos", () => {
  const tracks = ["Vox","Bass","Bass","","Vox"].map((name, i) =>
    ({ name, notes: [note(0)], reason: i === 4 ? "Inválida" : "", difficulty: i * 4 }));
  const labels = tracks.slice(0,4).map((_, i) => trackLabel(tracks, i));
  expect(labels.map(l => l.title)).toEqual(["Vox","Bass · 2","Bass · 3","Pista 4"]);
  expect(labels.map(l => l.dot)).toEqual(["🟢","🟢","🟠","🟠"]);
  expect(trackLabel([{...tracks[0], difficulty: 5}], 0).dot).toBe("🟡");
});

test("avisa al entrar, congela el pulso en pausa y evita huecos cortos", () => {
  const player = new Player([note(5), note(6.5), note(11)]);
  expect(entryCue(player)).toEqual({ text: "5", light: 0 });
  player.position = 1;
  expect(entryCue(player)).toEqual({ text: "4", light: 0 });
  player.reset();
  player.play(0);
  player.pause(2500);
  const cue = entryCue(player);
  player.update(4000);
  expect(entryCue(player)).toEqual(cue);
  expect(cue.text).toBe("3");
  player.play(4000);
  player.update(5000);
  expect(entryCue(player).text).toBe("2");
  expect(entryCue(player).light).toBeGreaterThan(cue.light);
  player.update(6000);
  expect(entryCue(player).text).toBe("1");
  for (const pos of [5, 6, 6.4, 6.5]) {
    player.position = pos;
    expect(entryCue(player)).toEqual({ text: "", light: 0 });
  }
  player.position = 8;
  expect(entryCue(player).text).toBe("3");
  player.position = 12;
  expect(entryCue(player).text).toBe("Fin de pista");
});

test("cuenta segundos reales a velocidad reducida", () => {
  const player = new Player([note(2.1)]);
  expect(entryCue(player).light).toBe(0);
  player.rate = .7;
  expect(entryCue(player).text).toBe("3");
  player.position = 1.4;
  expect(entryCue(player).text).toBe("1");
});
