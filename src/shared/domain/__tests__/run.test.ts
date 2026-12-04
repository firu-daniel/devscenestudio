import { describe, expect, it } from "vitest";
import { BoardColumn } from "../enums/runs/board-columns";
import { RunPhase } from "../enums/runs/run-phases";
import { columnOf } from "../run";

// 05-harness-integration.md "Status → board column", spelled out literally.
const EXPECTED: Record<RunPhase, BoardColumn> = {
  queued: "todo",
  running: "inProgress",
  paused: "inProgress",
  parked: "inProgress",
  park_loop: "inProgress",
  completed: "done",
  done: "done",
  failed: "done",
  stopped: "done",
};

describe("columnOf", () => {
  it("lists each phase once", () => {
    expect(new Set(Object.values(RunPhase)).size).toBe(
      Object.values(RunPhase).length,
    );
  });

  it("has an expected column for exactly the declared phases", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual(
      [...Object.values(RunPhase)].sort(),
    );
  });

  it.each(Object.values(RunPhase))("places %s in its board column", (phase) => {
    const column = columnOf({ phase });
    expect(column).toBe(EXPECTED[phase]);
    expect(Object.values(BoardColumn)).toContain(column);
  });

  it("reaches every board column", () => {
    const reached = new Set(
      Object.values(RunPhase).map((phase) => columnOf({ phase })),
    );
    expect([...reached].sort()).toEqual([...Object.values(BoardColumn)].sort());
  });
});
