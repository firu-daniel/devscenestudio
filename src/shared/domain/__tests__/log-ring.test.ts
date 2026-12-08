import { describe, expect, it } from "vitest";
import { LOG_RING_CAPACITY, LogRing } from "../log-ring";

type Line = { readonly seq: number; readonly text: string };
type Skipped = { readonly seq: number; readonly skipped: number };

function line(seq: number): Line {
  return { seq, text: `line ${String(seq)}` };
}

function seqs(ring: LogRing<{ readonly seq: number }>): number[] {
  return ring.toArray().map((item) => item.seq);
}

describe("LogRing capacity", () => {
  it("defaults to 10 000", () => {
    expect(LOG_RING_CAPACITY).toBe(10_000);
    const ring = new LogRing<Line>();
    expect(ring.capacity).toBe(10_000);
    expect(ring.size).toBe(0);
    expect(ring.version).toBe(0);
  });

  it("rejects zero, a negative number and a non-integer", () => {
    expect(() => new LogRing<Line>(0)).toThrow(RangeError);
    expect(() => new LogRing<Line>(-1)).toThrow(RangeError);
    expect(() => new LogRing<Line>(2.5)).toThrow(RangeError);
  });
});

describe("LogRing wrap-around", () => {
  it("evicts the oldest items once full", () => {
    const ring = new LogRing<Line>(3);
    ring.push([line(1), line(2)]);
    ring.push([line(3), line(4), line(5)]);
    expect(seqs(ring)).toEqual([3, 4, 5]);
    expect(ring.size).toBe(3);
    expect(ring.at(0)?.seq).toBe(3);
    expect(ring.at(3)).toBeUndefined();
    expect(ring.at(-1)).toBeUndefined();
  });
});

describe("LogRing ordering", () => {
  it("stays oldest-first across several wraps, at() agreeing", () => {
    const ring = new LogRing<Line>(4);
    ring.push([line(1), line(2), line(3)]);
    ring.push([line(4), line(5), line(6)]);
    ring.push([line(7)]);
    ring.push([line(8), line(9), line(10), line(11), line(12)]);
    ring.push([line(13), line(14)]);
    expect(seqs(ring)).toEqual([11, 12, 13, 14]);
    const items = ring.toArray();
    for (let i = 0; i < ring.size; i += 1) {
      expect(ring.at(i)).toBe(items[i]);
    }
  });

  it("returns a new array from toArray()", () => {
    const ring = new LogRing<Line>(3);
    ring.push([line(1)]);
    const first = ring.toArray();
    first.push(line(99));
    expect(seqs(ring)).toEqual([1]);
    expect(ring.toArray()).not.toBe(first);
  });
});

describe("LogRing seq dedupe", () => {
  it("drops items repeating or going below the newest seq", () => {
    const ring = new LogRing<Line>(10);
    ring.push([line(1), line(2), line(3)]);
    ring.push([line(3), line(2), line(4), line(4), line(1), line(5)]);
    expect(seqs(ring)).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("LogRing version", () => {
  it("increments by one per push that appended", () => {
    const ring = new LogRing<Line>(3);
    ring.push([line(1), line(2)]);
    expect(ring.version).toBe(1);
    ring.push([line(3), line(4), line(5)]);
    expect(ring.version).toBe(2);
  });

  it("is unchanged by an empty push and by an all-dropped push", () => {
    const ring = new LogRing<Line>(3);
    ring.push([]);
    expect(ring.version).toBe(0);
    ring.push([line(5)]);
    expect(ring.version).toBe(1);
    ring.push([]);
    ring.push([line(5), line(4)]);
    expect(ring.version).toBe(1);
  });
});

describe("LogRing skipped markers", () => {
  it("holds a skipped marker like any other item", () => {
    const ring = new LogRing<Skipped>(3);
    ring.push([{ seq: 7, skipped: 42 }]);
    expect(ring.toArray()).toEqual([{ seq: 7, skipped: 42 }]);
    expect(ring.at(0)).toEqual({ seq: 7, skipped: 42 });
  });
});
