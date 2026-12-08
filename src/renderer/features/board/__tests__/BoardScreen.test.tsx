import { act, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { BOARD_COLUMNS } from "../../../../shared/domain/board";
import { ConnectionState } from "../../../../shared/domain/enums/live/connection-states";
import { LiveEventKind } from "../../../../shared/domain/enums/live/live-event-kinds";
import { LiveSource } from "../../../../shared/domain/enums/live/live-sources";
import { RunPhase } from "../../../../shared/domain/enums/runs/run-phases";
import type { Issue } from "../../../../shared/domain/issue";
import type { RepoId } from "../../../../shared/domain/repo";
import type { Run } from "../../../../shared/domain/run";
import {
  applyIssuesEvent,
  applyRunsEvent,
  createBoardStore,
} from "../../../state/board-store";
import type { BoardStore } from "../../../state/board-store";
import { BoardStoreContext } from "../../../state/board-store-context";
import { BoardScreen } from "../BoardScreen";

const REPO = "owner/repo" as RepoId;
const BOARD_POPULATED = "board-populated";

function run(branch: string): Run {
  return {
    repo: REPO,
    branch,
    phase: RunPhase.Queued,
    updatedAt: "2026-12-04T10:00:00+00:00",
    openQuestions: 0,
    pr: null,
    issue: null,
  };
}

function issue(number: number): Issue {
  return {
    repo: REPO,
    number,
    title: `Issue ${String(number)}`,
    url: `https://github.invalid/o/r/issues/${String(number)}`,
  };
}

let store: BoardStore;
let mark: MockInstance<typeof performance.mark>;

function renderBoard(): void {
  render(
    <MemoryRouter>
      <BoardStoreContext value={store}>
        <BoardScreen />
      </BoardStoreContext>
    </MemoryRouter>,
  );
}

function populatedMarks(): number {
  return mark.mock.calls.filter(([name]) => name === BOARD_POPULATED).length;
}

beforeEach(() => {
  store = createBoardStore();
  mark = vi.spyOn(performance, "mark");
});

afterEach(() => {
  mark.mockRestore();
  performance.clearMarks(BOARD_POPULATED);
});

describe("BoardScreen", () => {
  it("renders the columns in BOARD_COLUMNS order with their titles", () => {
    renderBoard();
    const board = screen.getByTestId("board");
    const sections = within(board).getAllByTestId(/^board-column-(?!count)/);
    expect(sections.map((el) => el.dataset.testid)).toEqual(
      BOARD_COLUMNS.map((c) => `board-column-${c.id}`),
    );
    BOARD_COLUMNS.forEach((column, i) => {
      expect(sections[i]).toHaveTextContent(column.title);
    });
  });

  it("marks board-populated once, after both snapshots have rendered", () => {
    renderBoard();
    act(() => {
      applyRunsEvent(store, {
        kind: LiveEventKind.Snapshot,
        items: [run("feat/a")],
      });
    });
    expect(populatedMarks()).toBe(0);
    act(() => {
      applyIssuesEvent(store, {
        kind: LiveEventKind.Snapshot,
        items: [issue(7)],
      });
    });
    expect(populatedMarks()).toBe(1);
    act(() => {
      applyRunsEvent(store, {
        kind: LiveEventKind.Upsert,
        item: run("feat/b"),
      });
    });
    expect(populatedMarks()).toBe(1);
  });

  it("shows a status event in connection-status", () => {
    renderBoard();
    const status = screen.getByTestId("connection-status");
    const watch = within(status).getByTestId(
      `connection-status-${LiveSource.Watch}`,
    );
    expect(watch).toHaveTextContent("unknown");
    act(() => {
      applyRunsEvent(store, {
        kind: LiveEventKind.Status,
        source: LiveSource.Watch,
        state: ConnectionState.Reconnecting,
        since: "2026-12-04T10:05:00+00:00",
      });
    });
    expect(watch).toHaveTextContent(ConnectionState.Reconnecting);
    expect(watch).toHaveTextContent("2026-12-04T10:05:00+00:00");
    expect(watch.dataset.state).toBe(ConnectionState.Reconnecting);
  });
});
