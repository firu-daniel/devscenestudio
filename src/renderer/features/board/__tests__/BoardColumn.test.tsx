import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Profiler } from "react";
import { MemoryRouter, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD_COLUMNS } from "../../../../shared/domain/board";
import type { BoardColumnSpec } from "../../../../shared/domain/board";
import { LiveEventKind } from "../../../../shared/domain/enums/live/live-event-kinds";
import { BoardColumn } from "../../../../shared/domain/enums/runs/board-columns";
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
import { runDetailPath } from "../../run-detail/paths";
import { BoardColumn as ColumnView } from "../BoardColumn";

const REPO = "owner/repo" as RepoId;
const QUEUED = "feat/board_cards_day_1";
const LINKED_ISSUE = 42;
const OPEN_ISSUE = 7;

function run(branch: string, phase: RunPhase, issue: number | null): Run {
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
    url: `https://github.invalid/o/r/issues/${String(number)}`,
  };
}

function spec(id: BoardColumn): BoardColumnSpec {
  const found = BOARD_COLUMNS.find((c) => c.id === id);
  if (!found) throw new Error(`no column ${id}`);
  return found;
}

function LocationProbe() {
  return <span data-testid="location">{useLocation().pathname}</span>;
}

let store: BoardStore;

function renderTodo(onRender: () => void = vi.fn()): void {
  render(
    <MemoryRouter>
      <BoardStoreContext value={store}>
        <Profiler id="column" onRender={onRender}>
          <ColumnView column={spec(BoardColumn.Todo)} />
        </Profiler>
        <LocationProbe />
      </BoardStoreContext>
    </MemoryRouter>,
  );
}

function todoCards(): HTMLElement[] {
  const section = screen.getByTestId(`board-column-${BoardColumn.Todo}`);
  return within(section).queryAllByTestId("board-card");
}

function card(id: string): HTMLElement {
  const found = todoCards().find((el) => el.dataset.cardId === id);
  if (!found) throw new Error(`no card ${id}`);
  return found;
}

beforeEach(() => {
  store = createBoardStore();
  applyRunsEvent(store, {
    kind: LiveEventKind.Snapshot,
    items: [run(QUEUED, RunPhase.Queued, LINKED_ISSUE)],
  });
  applyIssuesEvent(store, {
    kind: LiveEventKind.Snapshot,
    items: [issue(LINKED_ISSUE), issue(OPEN_ISSUE)],
  });
});

describe("BoardColumn", () => {
  it("renders one Issue card and one queued run card in To Do", () => {
    renderTodo();
    const kinds = todoCards().map((el) => el.dataset.cardKind);
    expect(kinds).toEqual(["run", "issue"]);
    const count = screen.getByTestId("board-column-count");
    expect(count).toHaveTextContent("2");
  });

  it("shows the run's phase and linked Issue, and links to its detail", () => {
    renderTodo();
    const runCard = within(card(`run:${QUEUED}`));
    const phase = runCard.getByTestId("run-card-phase");
    expect(phase).toHaveTextContent(RunPhase.Queued);
    const linked = runCard.getByTestId("run-card-issue");
    expect(linked).toHaveTextContent(`#${String(LINKED_ISSUE)}`);
    const href = runCard.getByTestId("run-card-link").getAttribute("href");
    expect(href?.endsWith(runDetailPath(QUEUED))).toBe(true);
  });

  it("renders no Issue card for an open Issue a run is linked to", () => {
    renderTodo();
    const ids = todoCards().map((el) => el.dataset.cardId);
    expect(ids).not.toContain(`issue:${String(LINKED_ISSUE)}`);
    expect(ids).toContain(`issue:${String(OPEN_ISSUE)}`);
  });

  it("does not navigate when the Issue card's link is clicked", () => {
    renderTodo();
    const issueCard = within(card(`issue:${String(OPEN_ISSUE)}`));
    const notCancelled = fireEvent.click(issueCard.getByRole("link"));
    expect(notCancelled).toBe(false);
    expect(screen.getByTestId("location")).toHaveTextContent(/^\/$/);
  });

  it("does not re-render for an upsert of another column's run", () => {
    const onRender = vi.fn();
    renderTodo(onRender);
    onRender.mockClear();
    const other = run("feat/other_run", RunPhase.Running, null);
    act(() => {
      applyRunsEvent(store, { kind: LiveEventKind.Upsert, item: other });
    });
    expect(onRender).not.toHaveBeenCalled();
    expect(todoCards()).toHaveLength(2);
  });

  it("does not re-render an unchanged card when its column changes", () => {
    // Only RunCard reads `openQuestions`, so its reads count the card's renders.
    const unchanged = run(QUEUED, RunPhase.Queued, LINKED_ISSUE);
    let renders = 0;
    Object.defineProperty(unchanged, "openQuestions", {
      get: () => {
        renders += 1;
        return 0;
      },
    });
    applyRunsEvent(store, { kind: LiveEventKind.Upsert, item: unchanged });
    renderTodo();
    const before = renders;
    expect(before).toBeGreaterThan(0);
    const added = run("feat/another_queued", RunPhase.Queued, null);
    act(() => {
      applyRunsEvent(store, { kind: LiveEventKind.Upsert, item: added });
    });
    expect(todoCards()).toHaveLength(3);
    expect(renders).toBe(before);
  });
});
