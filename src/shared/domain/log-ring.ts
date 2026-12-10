// Bounded log store shared by main and renderer (07 §2 rows 6–7, §3.5 "Log
// tail"). In the renderer a mounted log tail owns one ring and a new
// subscription starts with an empty ring: main backfills it as ordinary
// batches, so the ring has no reset. `version` lets the renderer ingest on
// arrival and render at most once per frame.

export const LOG_RING_CAPACITY = 10_000;

export class LogRing<T extends { readonly seq: number }> {
  readonly #capacity: number;
  readonly #slots: (T | undefined)[];
  // Index of the oldest held item.
  #head = 0;
  #size = 0;
  #version = 0;

  constructor(capacity: number = LOG_RING_CAPACITY) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new RangeError(
        `LogRing capacity must be a positive integer, got ${String(capacity)}`,
      );
    }
    this.#capacity = capacity;
    this.#slots = new Array<T | undefined>(capacity).fill(undefined);
  }

  get capacity(): number {
    return this.#capacity;
  }

  get size(): number {
    return this.#size;
  }

  get version(): number {
    return this.#version;
  }

  // Drops an item whose seq is not above the newest held one, so seq stays a
  // unique, increasing render key.
  push(items: readonly T[]): void {
    let appended = false;
    for (const item of items) {
      const newest = this.#newest();
      if (newest !== undefined && item.seq <= newest.seq) continue;
      if (this.#size < this.#capacity) {
        this.#slots[(this.#head + this.#size) % this.#capacity] = item;
        this.#size += 1;
      } else {
        this.#slots[this.#head] = item;
        this.#head = (this.#head + 1) % this.#capacity;
      }
      appended = true;
    }
    if (appended) this.#version += 1;
  }

  at(index: number): T | undefined {
    if (!Number.isInteger(index) || index < 0 || index >= this.#size) {
      return undefined;
    }
    return this.#slots[(this.#head + index) % this.#capacity];
  }

  toArray(): T[] {
    const out: T[] = [];
    for (let i = 0; i < this.#size; i += 1) {
      const item = this.#slots[(this.#head + i) % this.#capacity];
      if (item !== undefined) out.push(item);
    }
    return out;
  }

  #newest(): T | undefined {
    return this.#size === 0 ? undefined : this.at(this.#size - 1);
  }
}
