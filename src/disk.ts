import { invoke } from "@tauri-apps/api/core";
import { storageError } from "./storage-error";
export function disk(root = "") {
  function call<T = void>(op: string, rel = "", data?: Uint8Array, expected?: string) {
    return invoke<T>("repertoire", {
      op,
      root,
      rel,
      data: data ? Array.from(data) : [],
      expected: expected ?? null,
    }).catch((e) => {
      throw storageError(e);
    });
  }
  return {
    pick: () => call<string | null>("pick"),
    restore: () => call<string | null>("restore"),
    activate: () => call("activate"),
    show: () => call("show"),
    list: (path = "") => call<[string, boolean][]>("list", path),
    mkdir: (path: string) => call("mkdir", path),
    read: (path: string) => call<string>("read", path),
    write: (path: string, text: string, expected?: string) =>
      call("write", path, new TextEncoder().encode(text), expected),
    midi: async (path: string) => new Uint8Array(await call<number[]>("midi", path)),
    copy: (path: string, data: Uint8Array) => call("copy", path, data),
    archive: (path: string, expected: string) => call("archive", path, undefined, expected),
    remove: (path: string) => call("remove", path),
    export: (data: Uint8Array) => call<boolean>("export", "", data),
  };
}
export type IO = ReturnType<typeof disk>;
