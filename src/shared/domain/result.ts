// Expected failures cross IPC as values, never as throws: `invoke` loses a thrown error's fields
// (07 §3.4 "Result"). Hand-written, no library.
export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}
