import { describe, expect, it } from "vitest";
import type {
  IssuesEvent,
  RunsEvent,
} from "../../../shared/contract/studio-live";
import { BoardColumn } from "../../../shared/domain/enums/runs/board-columns";
import { ConnectionState } from "../../../shared/domain/enums/live/connection-states";
import { LiveEventKind } from "../../../shared/domain/enums/live/live-event-kinds";
import { LiveSource } from "../../../shared/domain/enums/live/live-sources";
import { RunPhase } from "../../../shared/domain/enums/runs/run-phases";
import type { Issue } from "../../../shared/domain/issue";
import type { RepoId } from "../../../shared/domain/repo";
import type { Run } from "../../../shared/domain/run";
import {
  applyIssuesEvent,
  applyRunsEvent,
  createBoardStore,
} from "../board-store";

const REPO = "owner/repo" as RepoId;
const SINCE = "2026-12-04T10:00:00+00:00";

function run(
  branch: string,
  phase: RunPhase = RunPhase.Queued,
  issue: number | null = null,
): Run {
  return {
    repo: REPO,
    branch,
    phase,
    updatedAt: SINCE,
    openQuestions: 0,
    pr: null,
    issue,
  };
}

function issue(number: number, title = `Issue ${String(number)}`): Issue {
  return {
    repo: REPO,
    number,
    title,
    url: `https://example.test/issues/${String(number)}`,
  };
}

function runs(...items: Run[]): RunsEvent {
  return { kind: LiveEventKind.Snapshot, items };
}

function issues(...items: Issue[]): IssuesEvent {
  return { kind: LiveEventKind.Snapshot, items };
}

describe("createBoardStore", () => {
  it("starts empty, unloaded, with no connection status per source", () => {
    const state = createBoardStore().getState();
    expect(state.runs.size).toBe(0);
    expect(state.issues.size).toBe(0);
    expect(state.columns).toEqual({
      [BoardColumn.Todo]: [],
      [BoardColumn.InProgress]: [],
      [BoardColumn.Done]: [],
    });
    expect(state.connection).toEqual({
      [LiveSource.Watch]: null,
      [LiveSource.Gh]: null,
    });
    expect(state.runsLoaded).toBe(false);
    expect(state.issuesLoaded).toBe(false);
  });

  it("hands each store its own state", () => {
    const a = createBoardStore();
    const b = createBoardStore();
    applyRunsEvent(a, runs(run("a")));
    expect(b.getState().runs.size).toBe(0);
  });
});

describe("applyRunsEvent", () => {
  it("snapshot replaces the runs and sets runsLoaded", () => {
    const store = createBoardStore();
    applyRunsEvent(store, runs(run("a"), run("b")));
    applyRunsEvent(store, runs(run("c")));
    const state = store.getState();
    expect([...state.runs.keys()]).toEqual(["c"]);
    expect(state.runsLoaded).toBe(true);
    expect(state.issuesLoaded).toBe(false);
  });

  it("upsert of an existing run changes that entry only, in place", () => {
    const store = createBoardStore();
    applyRunsEvent(store, runs(run("a"), run("b"), run("c")));
    const before = store.getState().runs;
    const next = { ...run("b"), openQuestions: 2 };
    applyRunsEvent(store, { kind: LiveEventKind.Upsert, item: next });
    const after = store.getState().runs;
    expect(after).not.toBe(before);
    expect([...after.keys()]).toEqual(["a", "b", "c"]);
    expect(after.get("b")).toBe(next);
    expect(after.get("a")).toBe(before.get("a"));
    expect(after.get("c")).toBe(before.get("c"));
  });

  it("upsert of a new run appends", () => {
    const store = createBoardStore();
    applyRunsEvent(store, runs(run("a")));
    const before = store.getState().runs;
    applyRunsEvent(store, { kind: LiveEventKind.Upsert, item: run("z") });
    const after = store.getState().runs;
    expect([...after.keys()]).toEqual(["a", "z"]);
    expect(after.get("a")).toBe(before.get("a"));
  });

  it("remove deletes, and the others keep identity", () => {
    const store = createBoardStore();
    applyRunsEvent(store, runs(run("a"), run("b"), run("c")));
    const before = store.getState().runs;
    applyRunsEvent(store, { kind: LiveEventKind.Remove, id: "b" });
    const after = store.getState().runs;
    expect([...after.keys()]).toEqual(["a", "c"]);
    expect(after.get("a")).toBe(before.get("a"));
    expect(after.get("c")).toBe(before.get("c"));
  });

  it("remove of an unknown branch leaves the state object identical", () => {
    const store = createBoardStore();
    applyRunsEvent(store, runs(run("a")));
    const before = store.getState();
    applyRunsEvent(store, { kind: LiveEventKind.Remove, id: "missing" });
    expect(store.getState()).toBe(before);
  });

  it("status sets only its source and keeps runs, issues and columns", () => {
    const store = createBoardStore();
    applyRunsEvent(store, runs(run("a")));
    applyIssuesEvent(store, issues(issue(1)));
    const before = store.getState();
    applyRunsEvent(store, {
      kind: LiveEventKind.Status,
      source: LiveSource.Watch,
      state: ConnectionState.Live,
      since: SINCE,
    });
    const after = store.getState();
    expect(after.connection).toEqual({
      [LiveSource.Watch]: { state: ConnectionState.Live, since: SINCE },
      [LiveSource.Gh]: null,
    });
    expect(after.runs).toBe(before.runs);
    expect(after.issues).toBe(before.issues);
    expect(after.columns).toBe(before.columns);
  });
});

describe("applyIssuesEvent", () => {
  it("snapshot replaces the Issues and sets issuesLoaded", () => {
    const store = createBoardStore();
    applyIssuesEvent(store, issues(issue(1), issue(2)));
    applyIssuesEvent(store, issues(issue(3)));
    const state = store.getState();
    expect([...state.issues.keys()]).toEqual([3]);
    expect(state.issuesLoaded).toBe(true);
    expect(state.runsLoaded).toBe(false);
  });

  it("upsert of an existing Issue changes that entry only, in place", () => {
    const store = createBoardStore();
    applyIssuesEvent(store, issues(issue(1), issue(2), issue(3)));
    const before = store.getState().issues;
    const next = issue(2, "Renamed");
    applyIssuesEvent(store, { kind: LiveEventKind.Upsert, item: next });
    const after = store.getState().issues;
    expect([...after.keys()]).toEqual([1, 2, 3]);
    expect(after.get(2)).toBe(next);
    expect(after.get(1)).toBe(before.get(1));
    expect(after.get(3)).toBe(before.get(3));
  });

  it("upsert of a new Issue appends", () => {
    const store = createBoardStore();
    applyIssuesEvent(store, issues(issue(1)));
    const before = store.getState().issues;
    applyIssuesEvent(store, { kind: LiveEventKind.Upsert, item: issue(9) });
    const after = store.getState().issues;
    expect([...after.keys()]).toEqual([1, 9]);
    expect(after.get(1)).toBe(before.get(1));
  });

  it("remove deletes, and the others keep identity", () => {
    const store = createBoardStore();
    applyIssuesEvent(store, issues(issue(1), issue(2), issue(3)));
    const before = store.getState().issues;
    applyIssuesEvent(store, { kind: LiveEventKind.Remove, id: 2 });
    const after = store.getState().issues;
    expect([...after.keys()]).toEqual([1, 3]);
    expect(after.get(1)).toBe(before.get(1));
    expect(after.get(3)).toBe(before.get(3));
  });

  it("remove of an unknown number leaves the state object identical", () => {
    const store = createBoardStore();
    applyIssuesEvent(store, issues(issue(1)));
    const before = store.getState();
    applyIssuesEvent(store, { kind: LiveEventKind.Remove, id: 42 });
    expect(store.getState()).toBe(before);
  });

  it("status sets only its source and keeps runs, issues and columns", () => {
    const store = createBoardStore();
    applyRunsEvent(store, runs(run("a")));
    applyIssuesEvent(store, issues(issue(1)));
    const before = store.getState();
    applyIssuesEvent(store, {
      kind: LiveEventKind.Status,
      source: LiveSource.Gh,
      state: ConnectionState.Stale,
      since: SINCE,
    });
    const after = store.getState();
    expect(after.connection).toEqual({
      [LiveSource.Watch]: null,
      [LiveSource.Gh]: { state: ConnectionState.Stale, since: SINCE },
    });
    expect(after.runs).toBe(before.runs);
    expect(after.issues).toBe(before.issues);
    expect(after.columns).toBe(before.columns);
  });
});

describe("columns", () => {
  it("a run moving To Do to In Progress replaces only those two arrays", () => {
    const store = createBoardStore();
    applyRunsEvent(
      store,
      runs(run("a"), run("b", RunPhase.Running), run("c", RunPhase.Done)),
    );
    const before = store.getState().columns;
    applyRunsEvent(store, {
      kind: LiveEventKind.Upsert,
      item: run("a", RunPhase.Running),
    });
    const after = store.getState().columns;
    expect(after[BoardColumn.Todo]).not.toBe(before[BoardColumn.Todo]);
    expect(after[BoardColumn.InProgress]).not.toBe(
      before[BoardColumn.InProgress],
    );
    expect(after[BoardColumn.Done]).toBe(before[BoardColumn.Done]);
    expect(after[BoardColumn.Todo]).toEqual([]);
    expect(after[BoardColumn.InProgress]).toEqual(["run:a", "run:b"]);
  });

  it("an upsert that keeps the run's column keeps all three arrays", () => {
    const store = createBoardStore();
    applyRunsEvent(
      store,
      runs(run("a"), run("b", RunPhase.Running), run("c", RunPhase.Done)),
    );
    const before = store.getState().columns;
    applyRunsEvent(store, {
      kind: LiveEventKind.Upsert,
      item: run("b", RunPhase.Paused),
    });
    const after = store.getState().columns;
    expect(after).toBe(before);
    expect(after[BoardColumn.Todo]).toBe(before[BoardColumn.Todo]);
    expect(after[BoardColumn.InProgress]).toBe(before[BoardColumn.InProgress]);
    expect(after[BoardColumn.Done]).toBe(before[BoardColumn.Done]);
  });

  it("removing a run linked to an open Issue brings that Issue back to To Do", () => {
    const store = createBoardStore();
    applyIssuesEvent(store, issues(issue(7)));
    applyRunsEvent(store, runs(run("a", RunPhase.Running, 7)));
    expect(store.getState().columns[BoardColumn.Todo]).toEqual([]);
    applyRunsEvent(store, { kind: LiveEventKind.Remove, id: "a" });
    expect(store.getState().columns[BoardColumn.Todo]).toEqual(["issue:7"]);
  });

  it("an Issue linked by a run never appears as an item", () => {
    const store = createBoardStore();
    applyRunsEvent(store, runs(run("a", RunPhase.Queued, 7)));
    applyIssuesEvent(store, issues(issue(7), issue(8)));
    const { columns } = store.getState();
    const all = [
      ...columns[BoardColumn.Todo],
      ...columns[BoardColumn.InProgress],
      ...columns[BoardColumn.Done],
    ];
    expect(all).toEqual(["run:a", "issue:8"]);
  });

  it("never mutates a pushed value", () => {
    const store = createBoardStore();
    const a = Object.freeze(run("a"));
    const items = Object.freeze([a]);
    applyRunsEvent(store, { kind: LiveEventKind.Snapshot, items });
    applyRunsEvent(store, {
      kind: LiveEventKind.Upsert,
      item: Object.freeze(run("a", RunPhase.Running)),
    });
    expect(items).toEqual([a]);
    expect(a.phase).toBe(RunPhase.Queued);
  });
});
