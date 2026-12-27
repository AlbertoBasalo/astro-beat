import { expect, test } from "bun:test";
import { entryCue, trackLabel, trackWait } from "../src/features/practice/indicators";
import { Player } from "../src/shared/audio/player";

const note = (start: number) => ({ start, duration: 1, midi: 60 });

test("La espera del selector de práctica sigue la pausa y los saltos en ambos sentidos", () => {
  const track = { name: "Voz", reason: "" as const, notes: [{ ...note(2), duration: 2 }, note(9)] };
  const player = new Player([], 12);
  player.play(0);
  expect(trackWait(track, player)).toBe("En 2 s");
  player.update(2500);
  expect(trackWait(track, player)).toBe("Ahora");
  player.pause(5000);
  player.update(8000);
  expect(trackWait(track, player)).toBe("En 4 s");
  player.seek(6, 8000);
  expect(trackWait(track, player)).toBe("Fin");
  player.seek(-8, 8000);
  expect(trackWait(track, player)).toBe("Ahora");
});

test("distingue duplicados y pistas anónimas sin numerar nombres únicos", () => {
  const tracks = ["Vox", "Bass", "Bass", "", "Vox"].map((name, i) => ({
    name,
    notes: [note(0)],
    reason: i === 4 ? ("invalid" as const) : ("" as const),
    difficulty: i * 4,
  }));
  const labels = tracks.slice(0, 4).map((_, i) => trackLabel(tracks, i));
  expect(labels.map((l) => l.title)).toEqual(["Vox", "Bass · 2", "Bass · 3", "Pista 4"]);
  expect(labels.map((l) => l.dot)).toEqual(["🟢", "🟢", "🟠", "🟠"]);
  expect(trackLabel([{ ...tracks[0], difficulty: 5 }], 0).dot).toBe("🟡");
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
  player.rate = 0.7;
  expect(entryCue(player).text).toBe("3");
  player.position = 1.4;
  expect(entryCue(player).text).toBe("1");
});

test("SC0039 S0019R1 calcula la espera por pista sin alterar la reproducción", () => {
  const player = new Player([note(0), note(20)]);
  const track = { name: "Voz", reason: "" as const, notes: [note(2), note(9)] };
  player.position = 2;
  player.rate = 0.7;
  expect(trackWait(track, player)).toBe("Ahora");
  expect(trackWait({ ...track, notes: [note(9)] }, player)).toBe("En 10 s");
  expect(player.position).toBe(2);
  expect(player.notes[0].start).toBe(0);
  player.seek(5, 0);
  expect(trackWait(track, player)).toBe("En 3 s");
  player.speed(1, 0);
  expect(trackWait(track, player)).toBe("En 2 s");
  player.position = 9.5;
  expect(trackWait(track, player)).toBe("Ahora");
  player.position = 10;
  expect(trackWait(track, player)).toBe("Fin");
});
