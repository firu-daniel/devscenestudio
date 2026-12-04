// The renderer's mirror of main's read-model: pushed data only, normalised by id, applied in
// arrival order (07 §3.5). Column lists keep their identity unless their items changed, because
// a column move must change only two column lists' identity (07 §4.1 step 6).
import { createStore } from "zustand/vanilla";
import type { StoreApi } from "zustand/vanilla";
import type { IssuesEvent, RunsEvent } from "../../shared/contract/studio-live";
import { placeBoardItems } from "../../shared/domain/board";
import type { BoardItemId } from "../../shared/domain/board";
import type { BoardColumn } from "../../shared/domain/enums/runs/board-columns";
import type { ConnectionState } from "../../shared/domain/enums/live/connection-states";
import { LiveEventKind } from "../../shared/domain/enums/live/live-event-kinds";
import { LiveSource } from "../../shared/domain/enums/live/live-sources";
import type { Issue } from "../../shared/domain/issue";
import type { Run } from "../../shared/domain/run";

export interface ConnectionStatus {
  readonly state: ConnectionState;
  readonly since: string;
}

export type BoardColumns = Readonly<
  Record<BoardColumn, readonly BoardItemId[]>
>;

export interface BoardState {
  // By branch, in arrival order.
  readonly runs: ReadonlyMap<string, Run>;
  // By number, in arrival order.
  readonly issues: ReadonlyMap<number, Issue>;
  readonly columns: BoardColumns;
  readonly connection: Readonly<Record<LiveSource, ConnectionStatus | null>>;
  // The first snapshot for that source has been applied.
  readonly runsLoaded: boolean;
  readonly issuesLoaded: boolean;
}

export type BoardStore = StoreApi<BoardState>;

export function createBoardStore(): BoardStore {
  const connection = {} as Record<LiveSource, ConnectionStatus | null>;
  for (const source of Object.values(LiveSource)) {
    connection[source] = null;
  }
  return createStore<BoardState>()(() => ({
    runs: new Map(),
    issues: new Map(),
    columns: placeBoardItems([], []),
    connection,
    runsLoaded: false,
    issuesLoaded: false,
  }));
}

export function applyRunsEvent(store: BoardStore, event: RunsEvent): void {
  const state = store.getState();
  switch (event.kind) {
    case LiveEventKind.Snapshot: {
      const runs = new Map<string, Run>();
      for (const run of event.items) {
        runs.set(run.branch, run);
      }
      store.setState({
        runs,
        runsLoaded: true,
        columns: nextColumns(state.columns, runs, state.issues),
      });
      return;
    }
    case LiveEventKind.Upsert: {
      const runs = new Map(state.runs);
      runs.set(event.item.branch, event.item);
      store.setState({
        runs,
        columns: nextColumns(state.columns, runs, state.issues),
      });
      return;
    }
    case LiveEventKind.Remove: {
      if (!state.runs.has(event.id)) {
        return;
      }
      const runs = new Map(state.runs);
      runs.delete(event.id);
      store.setState({
        runs,
        columns: nextColumns(state.columns, runs, state.issues),
      });
      return;
    }
    case LiveEventKind.Status:
      setConnection(store, event.source, event.state, event.since);
      return;
  }
}

export function applyIssuesEvent(store: BoardStore, event: IssuesEvent): void {
  const state = store.getState();
  switch (event.kind) {
    case LiveEventKind.Snapshot: {
      const issues = new Map<number, Issue>();
      for (const issue of event.items) {
        issues.set(issue.number, issue);
      }
      store.setState({
        issues,
        issuesLoaded: true,
        columns: nextColumns(state.columns, state.runs, issues),
      });
      return;
    }
    case LiveEventKind.Upsert: {
      const issues = new Map(state.issues);
      issues.set(event.item.number, event.item);
      store.setState({
        issues,
        columns: nextColumns(state.columns, state.runs, issues),
      });
      return;
    }
    case LiveEventKind.Remove: {
      if (!state.issues.has(event.id)) {
        return;
      }
      const issues = new Map(state.issues);
      issues.delete(event.id);
      store.setState({
        issues,
        columns: nextColumns(state.columns, state.runs, issues),
      });
      return;
    }
    case LiveEventKind.Status:
      setConnection(store, event.source, event.state, event.since);
      return;
  }
}

function setConnection(
  store: BoardStore,
  source: LiveSource,
  state: ConnectionState,
  since: string,
): void {
  store.setState((previous) => ({
    connection: { ...previous.connection, [source]: { state, since } },
  }));
}

function nextColumns(
  previous: BoardColumns,
  runs: ReadonlyMap<string, Run>,
  issues: ReadonlyMap<number, Issue>,
): BoardColumns {
  const placed = placeBoardItems(runs.values(), issues.values());
  let changed = false;
  const next = {} as Record<BoardColumn, readonly BoardItemId[]>;
  for (const column of Object.keys(placed) as BoardColumn[]) {
    const before = previous[column];
    const after = placed[column];
    if (sameIds(before, after)) {
      next[column] = before;
    } else {
      next[column] = after;
      changed = true;
    }
  }
  return changed ? next : previous;
}

function sameIds(
  a: readonly BoardItemId[],
  b: readonly BoardItemId[],
): boolean {
  return a.length === b.length && a.every((id, i) => id === b[i]);
}
