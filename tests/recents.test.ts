import { expect, test } from "bun:test";
import { decode, encode, parseSongs, remember, type Song } from "../src/recents";

test("conserva ocho temas por orden de uso y distingue homónimos", () => {
  let songs: Song[] = [];
  for (let n = 0; n < 10; n++)
    songs = remember(songs, encode("tema.mid", new Uint8Array([n]).buffer));
  songs = remember(songs, songs[3]!);
  expect(parseSongs(JSON.stringify(songs)).map(s => new Uint8Array(decode(s))[0]))
    .toEqual([6,9,8,7,5,4,3,2]);
});

test("recupera todos los bytes y descarta entradas incompletas", () => {
  const bytes = Uint8Array.from({ length: 17000 }, (_, i) => i % 256);
  const items = parseSongs(JSON.stringify([null, {}, encode("a.mid", bytes.buffer)]));
  expect(items).toHaveLength(1);
  expect(new Uint8Array(decode(items[0]!))).toEqual(bytes);
});
