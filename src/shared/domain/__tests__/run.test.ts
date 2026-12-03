import { describe, expect, it } from "vitest";
import {
  BOARD_COLUMNS,
  RUN_PHASES,
  columnOf,
  type BoardColumn,
  type RunPhase,
} from "../run";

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
    expect(new Set(RUN_PHASES).size).toBe(RUN_PHASES.length);
  });

  it("has an expected column for exactly the declared phases", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual([...RUN_PHASES].sort());
  });

  it.each(RUN_PHASES)("places %s in its board column", (phase) => {
    const column = columnOf({ phase });
    expect(column).toBe(EXPECTED[phase]);
    expect(BOARD_COLUMNS).toContain(column);
  });

  it("reaches every board column", () => {
    const reached = new Set(RUN_PHASES.map((phase) => columnOf({ phase })));
    expect([...reached].sort()).toEqual([...BOARD_COLUMNS].sort());
  });
});
