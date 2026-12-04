import { describe, expect, it } from "vitest";
import {
  BOARD_COLUMNS,
  issueItemId,
  parseBoardItemId,
  placeBoardItems,
  runItemId,
} from "../board";
import { BoardColumn } from "../enums/runs/board-columns";
import { RunPhase } from "../enums/runs/run-phases";
import type { Issue } from "../issue";
import type { RepoId } from "../repo";
import { columnOf } from "../run";
import type { Run } from "../run";

const REPO = "owner/repo" as RepoId;

function run(
  branch: string,
  phase: RunPhase,
  issue: number | null = null,
): Run {
  return {
    repo: REPO,
    branch,
    phase,
    updatedAt: "2026-12-04T10:00:00+00:00",
    openQuestions: 0,
    pr: null,
    issue,
  };
}

function issue(number: number): Issue {
  return {
    repo: REPO,
    number,
    title: `Issue ${String(number)}`,
    url: `https://example.test/issues/${String(number)}`,
  };
}

describe("BOARD_COLUMNS", () => {
  const ids = BOARD_COLUMNS.map((c) => c.id);

  it("lists todo, inProgress, done in order", () => {
    expect(ids).toEqual(["todo", "inProgress", "done"]);
  });

  it("covers exactly the declared board columns", () => {
    expect([...ids].sort()).toEqual([...Object.values(BoardColumn)].sort());
  });

  it("titles the columns To Do, In Progress, Done", () => {
    const titles = BOARD_COLUMNS.map((c) => c.title);
    expect(titles).toEqual(["To Do", "In Progress", "Done"]);
  });

  it("is frozen", () => {
    expect(Object.isFrozen(BOARD_COLUMNS)).toBe(true);
  });
});

describe("board item ids", () => {
  const BRANCHES = ["main", "feature/x", "fix:colon/and:slash", "a::b"];

  it.each(BRANCHES)("round-trips run branch %s", (branch) => {
    const id = runItemId(branch);
    expect(id).toBe(`run:${branch}`);
    expect(parseBoardItemId(id)).toEqual({ kind: "run", branch });
  });

  it("round-trips an issue number", () => {
    const id = issueItemId(42);
    expect(id).toBe("issue:42");
    expect(parseBoardItemId(id)).toEqual({ kind: "issue", number: 42 });
  });
});

describe("placeBoardItems", () => {
  it("gives three empty columns for empty inputs", () => {
    expect(placeBoardItems([], [])).toEqual({
      todo: [],
      inProgress: [],
      done: [],
    });
  });

  it("does not place an Issue with a run as a separate item", () => {
    const runs = [run("b7", RunPhase.Running, 7)];
    const placed = placeBoardItems(runs, [issue(7)]);
    expect(placed).toEqual({
      todo: [],
      inProgress: ["run:b7"],
      done: [],
    });
    expect(Object.values(placed).flat()).not.toContain("issue:7");
  });

  it("places an Issue with no run in To Do", () => {
    expect(placeBoardItems([], [issue(3)])).toEqual({
      todo: ["issue:3"],
      inProgress: [],
      done: [],
    });
  });

  it("places a run linked to an absent Issue normally", () => {
    expect(placeBoardItems([run("b9", RunPhase.Done, 9)], [])).toEqual({
      todo: [],
      inProgress: [],
      done: ["run:b9"],
    });
  });

  it.each(Object.values(RunPhase))("places a %s run by columnOf", (phase) => {
    const placed = placeBoardItems([run("b", phase)], []);
    const column = columnOf({ phase });
    for (const id of Object.values(BoardColumn)) {
      expect(placed[id]).toEqual(id === column ? ["run:b"] : []);
    }
  });

  it("orders runs first in input order, then Issues in input order", () => {
    const placed = placeBoardItems(
      [
        run("q2", RunPhase.Queued),
        run("r1", RunPhase.Running),
        run("q1", RunPhase.Queued, 5),
      ],
      [issue(9), issue(5), issue(1)],
    );
    expect(placed).toEqual({
      todo: ["run:q2", "run:q1", "issue:9", "issue:1"],
      inProgress: ["run:r1"],
      done: [],
    });
  });
});
