export class StorageError extends Error {
  constructor(
    readonly code: "conflict" | "pending" | "other",
    cause: unknown,
  ) {
    super(String(cause), { cause });
  }
}
export function storageError(cause: unknown) {
  const message = cause instanceof Error ? cause.message : cause;
  return new StorageError(
    message === "Conflicto externo"
      ? "conflict"
      : message === "Pendiente de sincronización"
        ? "pending"
        : "other",
    cause,
  );
}
export const conflict = () => new StorageError("conflict", "Conflicto externo");
