import { files } from "./files";
import { firstPlayable, type Library, type Recent } from "./library";
import { readMidi } from "./midi";
import { catalogEntries, normalize, reviewLabel, type Entry } from "./search";
import {
  Repertoire,
  disk,
  entries,
  recent,
  settings,
  hash,
  catalogId,
  workId,
  type RecordFile,
  type Selection,
} from "./repertoire";

export function groups(records: RecordFile[], catalog: Entry[], query: string, filter: number) {
  type Group = { record?: RecordFile; remote: Entry[]; title: string; artist: string; last: string };
  const rows: Group[] = [];
  const known = new Map<string, Group>();
  const downloaded = new Set<string>();
  for (const record of records) {
    const t = record.theme;
    const row = {
      record,
      remote: [],
      title: t.titulo,
      artist: t.artista,
      last:
        entries(t)
          .map((x) => x.item.practica?.ultimoUso ?? "")
          .sort()
          .pop() ?? "",
    };
    rows.push(row);
    if (t.obraId) known.set(t.obraId, row);
    for (const a of t.arreglos) if (a.catalogoId) downloaded.add(a.catalogoId);
  }
  for (const entry of catalog) {
    if (downloaded.has(catalogId(entry))) continue;
    const id = workId(entry);
    let row = known.get(id);
    if (!row) {
      row = { remote: [], title: entry.titulo, artist: entry.artista, last: "" };
      known.set(id, row);
      rows.push(row);
    }
    row.remote.push(entry);
  }
  return rows
    .filter(({ record, remote, title, artist }) => {
      const t = record?.theme;
      const text = normalize(
        [
          title,
          artist,
          ...remote.map((e) => e.titulo),
          ...(t ? entries(t).map((x) => x.item.nombre) : []),
        ].join(" "),
      );
      return (
        [true, !!t, remote.length, t?.arreglos.some((a) => a.versiones.length), t?.favorito][filter] &&
        normalize(query)
          .split(" ")
          .every((w) => text.includes(w))
      );
    })
    .sort((a, b) => b.last.localeCompare(a.last) || a.title.localeCompare(b.title, "es"));
}

function action(label: string, run: () => unknown) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = async () => {
    b.disabled = true;
    try {
      await run();
    } catch (e) {
      alert(String(e));
    } finally {
      b.disabled = false;
    }
  };
  return b;
}
function line(...parts: (string | HTMLElement)[]) {
  const el = document.createElement("div");
  el.append(...parts);
  return el;
}
export class Collection {
  store?: Repertoire;
  path = "";
  private folders = document.querySelector<HTMLDetailsElement>("#folders")!;
  private filter = document.querySelector<HTMLSelectElement>("#filter")!;
  private issues = document.querySelector<HTMLElement>("#issues")!;
  private list = document.querySelector<HTMLElement>("#songs")!;
  private query = document.querySelector<HTMLInputElement>("#search")!;
  constructor(
    private library: Library,
    private play: (s: Selection, edit?: boolean) => Promise<void>,
    private download: (e: Entry) => HTMLElement,
  ) {}
  async init() {
    this.folders.hidden = false;
    this.filter.onchange = () => this.display();
    this.folders.querySelector("div")!.append(
      action("Crear", () => this.choose(true)),
      action("Abrir", () => this.choose(false)),
      action("Reintentar", () => this.initPath()),
      action("Explorador", () => this.store?.io("show")),
      action("Incorporar 0.1.0", () => this.migrate()),
    );
    await this.initPath();
  }
  private async initPath() {
    try {
      this.path = (await disk()<string>("restore")) || "";
      if (this.path) {
        const rep = new Repertoire(disk(this.path));
        await rep.open();
        this.store = rep;
      }
    } catch (e) {
      this.path ||= "Ruta no disponible";
      this.store = undefined;
      this.issues.textContent = "No se pudo abrir la carpeta. Reintenta o elige otra. " + String(e);
    }
    this.status();
  }
  private status() {
    this.folders.querySelector("p")!.textContent =
      this.path || "Biblioteca de 0.1.0 · Crea o abre una carpeta para usar arreglos y versiones.";
    this.folders.open = !this.store;
    for (const button of this.folders.querySelectorAll("button"))
      if (["Explorador", "Incorporar 0.1.0"].includes(button.textContent ?? "")) button.hidden = !this.store;
    this.filter.hidden = !this.store;
    if (this.path) this.display();
  }
  private async choose(create: boolean) {
    const path = await disk()<string>("pick");
    if (!path) return;
    const rep = new Repertoire(disk(path));
    if (create) await rep.create();
    else await rep.open();
    if (confirm("¿Revisar los MIDI de la instalación anterior para incorporarlos?")) await this.migrate(rep);
    await rep.open();
    await rep.io("activate");
    this.store = rep;
    this.path = path;
    this.filter.selectedIndex = 0;
    this.status();
  }
  private async migrate(rep = this.store) {
    if (!rep) throw Error("Primero crea o abre una carpeta.");
    const songs = await this.library.catalog();
    const seen = new Set<string>();
    const preview: string[] = [];
    const pending: { song: Recent; data: Uint8Array }[] = [];
    for (const song of songs) {
      try {
        const data = await files.read(song.archivo);
        if (!data) throw Error();
        readMidi(data.slice().buffer);
        const digest = await hash(data);
        const repeat = seen.has(digest) || (await rep.duplicate(digest));
        seen.add(digest);
        preview.push(
          song.archivo +
            " · " +
            (repeat
              ? "Repetido"
              : digest.startsWith("836461a0695de263")
                ? "Incluido"
                : "Origen desconocido") +
            " " +
            (song.ultimoUso || "") +
            (song.mezcla ? " · Mezcla" : ""),
        );
        pending.push({ song, data });
      } catch {
        preview.push(song.archivo + " · No disponible");
      }
    }
    for (const song of this.library.songs)
      if (!songs.includes(song)) preview.push(song.archivo + " · Sin archivo");
    if (!preview.length) {
      alert("No hay temas anteriores.");
      return;
    }
    if (!confirm(preview.join("\n") + "\n¿Copiar los MIDI válidos y sus ajustes sin borrar los anteriores?"))
      return;
    for (const { song, data } of pending) {
      const old = { ...song };
      if (old.ultimoUso && Number.isFinite(Date.parse(old.ultimoUso)))
        old.ultimoUso = new Date(old.ultimoUso).toISOString();
      const result = await rep.add(song.archivo.slice(5), data, { legacy: old });
      if (result.existing && (old.ultimoUso || old.mezcla || old.pista || old.velocidad)) {
        const current = settings(recent(result.item));
        if (
          (JSON.stringify({ ...current, ultimoUso: undefined }) !==
            JSON.stringify({ ...settings(old), ultimoUso: undefined }) ||
            current.ultimoUso !== old.ultimoUso) &&
          confirm(
            song.archivo +
              " · ¿Usar los ajustes anteriores?\n" +
              JSON.stringify(settings(old)) +
              "\nCancelar conserva los actuales\n" +
              JSON.stringify(current),
          )
        )
          await rep.practice(result, old);
      }
    }
    await rep.open();
    if (rep === this.store) this.display();
  }
  async importFile(file: File, data: Uint8Array, entry?: Entry) {
    const rep = this.store!;
    const match = rep.records.find((r) =>
      r.theme.arreglos.some(
        (a) => (a.original ?? a.nombre + ".mid").toLowerCase() === file.name.toLowerCase(),
      ),
    );
    const parent =
      !entry &&
      match &&
      !(await rep.duplicate(await hash(data))) &&
      confirm("¿Añadir otro arreglo de " + match.theme.titulo + "? Cancelar crea un tema independiente.")
        ? match
        : undefined;
    const result = await rep.add(file.name, data, { entry, parent });
    this.filter.selectedIndex = 0;
    this.query.value = "";
    this.display(result.record.dir);
    return result;
  }
  async refresh(focus?: string) {
    await this.library.flush();
    if (!this.store) return;
    try {
      await this.store.open();
      this.display(focus);
    } catch {
      await this.initPath();
    }
  }
  display(focus?: string) {
    const rep = this.store;
    document.querySelector<HTMLElement>("#repertoire")!.hidden = true;
    this.list.replaceChildren();
    if (!rep) return;
    this.issues.replaceChildren(...rep.issues.map((i) => line(i)));
    for (const copy of rep.conflicts)
      this.issues.append(
        line(
          copy.dir,
          action("Conservar ambas", async () => {
            await rep.separate(copy);
            await this.refresh();
          }),
        ),
      );
    for (const path of rep.loose)
      this.issues.append(
        line(
          path,
          action("Recuperar en copia", async () => {
            const data = await rep.bytes(path);
            const result = await rep.add(path.split("/").pop()!, data);
            this.display(result.record.dir);
          }),
          action("Vincular", async () => {
            const choices = rep.records.map((r) => r.theme.titulo);
            const index =
              Number(prompt(choices.map((name, i) => i + 1 + " · " + name).join("\n") + "\nNúmero de tema")) -
              1;
            const parent = rep.records[index];
            if (parent) {
              await rep.add(path.split("/").pop()!, await rep.bytes(path), { parent });
              this.display(parent.dir);
            }
          }),
        ),
      );
    const rows = groups(rep.records, catalogEntries(), this.query.value, this.filter.selectedIndex);
    for (const { record, remote, title, artist } of rows) {
      const details = document.createElement("details");
      const heading = document.createElement("summary");
      heading.textContent = [title, artist].filter(Boolean).join(" · ");
      details.append(heading);
      const controls = line();
      if (record) {
        const theme = record.theme;
        const choices = entries(theme)
          .map((x) => ({ ...x, record }))
          .filter((s) => this.filter.selectedIndex !== 3 || s.item !== s.arr);
        const sorted = [...choices].sort((a, b) =>
          (b.item.practica?.ultimoUso ?? "").localeCompare(a.item.practica?.ultimoUso ?? ""),
        );
        controls.append(
          action(theme.favorito ? "★ Favorito" : "☆ Favorito", async () => {
            await rep.update(record, (t) => {
              t.favorito = !t.favorito;
            });
            this.display(record.dir);
          }),
          action("Practicar", async () => {
            details.open = true;
            for (const s of sorted) {
              try {
                const tracks = readMidi((await rep.read(s)).slice().buffer);
                if (firstPlayable(tracks, s.item.practica?.pista, s.item.practica?.mezcla) >= 0)
                  return this.play(s);
              } catch {
                if (s.item.practica?.ultimoUso) {
                  alert(s.item.nombre + " no está disponible. Elige otra opción en la ficha.");
                  return;
                }
              }
            }
            alert("Elige Editar para revisar las pistas.");
          }),
        );
        for (const { arr, item } of choices) {
          const selection = { record, arr, item };
          const entry = catalogEntries().find((e) => catalogId(e) === arr.catalogoId);
          const info = document.createElement("span");
          info.textContent = [
            item === arr ? arr.nombre : "↳ " + item.nombre,
            item === arr ? arr.origen : "Personal",
            item === arr && reviewLabel(entry),
            item.practica?.pista && "Pista " + item.practica.pista,
            item.practica?.velocidad ? item.practica.velocidad + " %" : "Sin practicar",
            rep.missing.has(record.dir + "/" + item.archivo.toLowerCase()) && "No disponible",
          ]
            .filter(Boolean)
            .join(" · ");
          const row = line(
            info,
            action(
              rep.missing.has(record.dir + "/" + item.archivo.toLowerCase()) ? "Localizar" : "Practicar",
              () => this.play(selection),
            ),
            action("Editar", () => this.play(selection, true)),
            action("Eliminar", async () => {
              if (item === arr && arr.versiones.length)
                throw Error("Elimina primero las versiones de este arreglo.");
              if (
                confirm(
                  item === arr && theme.arreglos.length === 1
                    ? "¿Mover el tema completo a la carpeta retirados?"
                    : "¿Eliminar " + item.nombre + "?",
                )
              ) {
                await rep.remove(selection);
                await this.refresh(record.dir);
              }
            }),
          );
          if (item === arr && arr.origen === "desconocido" && !arr.versiones.length) {
            row.append(
              action("Vincular como versión", async () => {
                const targets = rep.records
                  .filter((r) => r !== record)
                  .flatMap((r) => r.theme.arreglos.map((a) => ({ record: r, arr: a, item: a })));
                if (!targets.length) throw Error("Falta otro arreglo al que vincular esta copia.");
                const choice = prompt(
                  "Elige el número del arreglo de origen. Se conservará la copia anterior en el repertorio.\n" +
                    targets
                      .map((s, i) => i + 1 + " · " + s.record.theme.titulo + " · " + s.arr.nombre)
                      .join("\n"),
                );
                const parent = targets[Number(choice) - 1];
                if (!parent) return;
                await rep.version(parent, item.nombre, await rep.read(selection), item.practica ?? {});
                if (confirm("¿Retirar la ficha independiente?")) await rep.remove(selection);
                await this.refresh(parent.record.dir);
              }),
            );
          }
          if (item === arr && arr.paginaFuente && /^https:\/\//.test(arr.paginaFuente)) {
            const link = document.createElement("a");
            link.href = arr.paginaFuente;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Fuente ↗";
            info.append(" · ", link);
          }
          details.append(row);
        }
      }
      for (const entry of remote) details.append(this.download(entry));
      details.open =
        !!this.query.value || (record?.dir === focus && !!focus) || this.filter.selectedIndex === 3;
      const section = document.createElement("section");
      section.append(details, controls);
      this.list.append(section);
    }
    if (!rows.length) this.list.textContent = "Sin resultados.";
  }
}
