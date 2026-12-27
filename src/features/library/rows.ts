import { entryFor, reviewLabel, type Entry } from "../../shared/songs/catalog";
import { describe } from "../../shared/songs/names";
import type { Recent } from "../../shared/songs/settings";

export function libraryRows(openSong: (source: Recent | Entry, edit?: boolean) => Promise<void>) {
  function songButton(song: Recent) {
    const item = document.createElement("button");
    const entry = entryFor(song.archivo);
    const { title, author } = describe(song.archivo);
    item.title = song.archivo.slice(5);
    item.innerHTML =
      '<span class="arrow" aria-hidden="true">▶</span><span><strong></strong><small></small></span><span class="artist"></span><span class="rate"></span>';
    item.querySelector("strong")!.textContent = entry?.titulo ?? title;
    item.querySelector(".artist")!.textContent = entry?.artista ?? author;
    item.querySelector("small")!.textContent = song.pista
      ? ["Pista " + song.pista, song.nombrePista].filter(Boolean).join(" · ")
      : reviewLabel(entry) || "Sin practicar";
    item.querySelector(".rate")!.textContent = song.velocidad ? song.velocidad + " %" : "Abrir";
    item.onclick = () => openSong(song);
    const row = document.createElement("div");
    const editor = document.createElement("button");
    editor.className = "edit";
    editor.textContent = "Pistas";
    editor.setAttribute("aria-label", "Editar pistas de " + (entry?.titulo ?? title));
    editor.onclick = () => openSong(song, true);
    row.append(item, editor);
    return row;
  }

  function resultRow(entry: Entry) {
    const row = document.createElement("div");
    const source = document.createElement("a");
    source.href = entry.paginaFuente;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    source.textContent =
      new URL(entry.paginaFuente).hostname === "bitmidi.com" ? "BitMidi ↗" : "MIDI-Karaoke ↗";
    const label = document.createElement("span");
    label.textContent = entry.titulo + " · " + entry.artista;
    label.append(document.createElement("br"), source);
    const status = reviewLabel(entry);
    if (status) label.append(" · " + status);
    const action = entry.status === "incompatible" ? "Descargar" : "Descargar y abrir";
    const download = document.createElement("button");
    download.textContent = action;
    download.onclick = async () => {
      download.textContent = "Descargando…";
      await openSong(entry);
      download.textContent = action;
    };
    row.append(label, download);
    return row;
  }

  return { songButton, resultRow };
}
