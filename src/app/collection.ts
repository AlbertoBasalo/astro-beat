import { disk } from "../shared/storage/disk";
import { files } from "../shared/storage/files";
import type { Library } from "../features/library/library";
import { previewMigration, migrate } from "../features/repertoire/migration";
import { candidate, type Prepared } from "./opening";
import { catalogEntries, reviewLabel, type Entry } from "../shared/songs/catalog";
import { normalize } from "../features/library/search";
import {
  Repertoire,
  entries,
  catalogId,
  workId,
  type RecordFile,
  type Selection,
} from "../features/repertoire/repertoire";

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
    private play: (s: Selection, edit?: boolean, prepared?: Prepared) => Promise<void>,
    private download: (e: Entry) => HTMLElement,
  ) {}
  private folderActions = [
    action("Explorador", () => this.store?.io.show()),
    action("Incorporar 0.1.0", () => this.migrate()),
  ];
  async init() {
    this.folders.hidden = false;
    this.filter.onchange = () => this.display();
    this.folders.querySelector("div")!.append(
      action("Crear", () => this.choose(true)),
      action("Abrir", () => this.choose(false)),
      action("Reintentar", () => this.initPath()),
      ...this.folderActions,
    );
    await this.initPath();
  }
  private async initPath() {
    try {
      this.path = (await disk().restore()) || "";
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
    for (const button of this.folderActions) button.hidden = !this.store;
    this.filter.hidden = !this.store;
    if (this.path) this.display();
  }
  private async choose(create: boolean) {
    const path = await disk().pick();
    if (!path) return;
    const rep = new Repertoire(disk(path));
    if (create) await rep.create();
    else await rep.open();
    if (confirm("¿Revisar los MIDI de la instalación anterior para incorporarlos?")) await this.migrate(rep);
    await rep.open();
    await rep.io.activate();
    this.store = rep;
    this.path = path;
    this.filter.selectedIndex = 0;
    this.status();
  }
  private async migrate(rep = this.store) {
    if (!rep) throw Error("Primero crea o abre una carpeta.");
    const plan = await previewMigration(rep, await this.library.catalog(), this.library.songs, (path) =>
      files.read(path),
    );
    if (!plan.preview.length) return alert("No hay temas anteriores.");
    if (
      !confirm(
        plan.preview.join("\n") + "\n¿Copiar los MIDI válidos y sus ajustes sin borrar los anteriores?",
      )
    )
      return;
    await migrate(rep, plan, (path, old, current) =>
      confirm(
        path +
          " · ¿Usar los ajustes anteriores?\n" +
          JSON.stringify(old) +
          "\nCancelar conserva los actuales\n" +
          JSON.stringify(current),
      ),
    );
    if (rep === this.store) this.display();
  }
  imported(result: Selection) {
    this.filter.selectedIndex = 0;
    this.query.value = "";
    this.display(result.record.dir);
  }
  async refresh(focus?: string) {
    await this.library.flush();
    if (!this.store) return;
    try {
      await this.store.open();
      this.display(focus, true);
    } catch {
      await this.initPath();
    }
  }
  display(focus?: string, restoreFocus = false) {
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
            const choice = await candidate(rep, sorted);
            if ("message" in choice) return alert(choice.message);
            return this.play(choice.selection, false, choice);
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
      if (restoreFocus && focus && record?.dir === focus) heading.focus();
    }
    if (!rows.length) this.list.textContent = "Sin resultados.";
  }
}
