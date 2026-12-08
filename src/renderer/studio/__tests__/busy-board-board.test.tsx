// Lives under studio/ because no other renderer module may import fixture code.
import { render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { BoardColumn } from "../../../shared/domain/enums/runs/board-columns";
import { App } from "../../App";
import { createBoardStore } from "../../state/board-store";
import type { BoardState, BoardStore } from "../../state/board-store";
import { createQueryClient } from "../../state/query-client";
import { createFixtureStudio, FIXTURE_REPO } from "../fixture";
import { installStudio } from "../studio";

const MOVED = "fixture/card-001";
const CARD_COUNT = 300;

interface Transition {
  readonly state: BoardState;
  readonly prev: BoardState;
}

let store: BoardStore;
let transitions: Transition[];
let unsubscribe: () => void;
let unmount: () => void;

beforeEach(() => {
  installStudio(createFixtureStudio("?scenario=busyBoard&speed=0"));
  window.location.hash = "#/";
  store = createBoardStore();
  transitions = [];
  unsubscribe = store.subscribe((state, prev) => {
    transitions.push({ state, prev });
  });
  ({ unmount } = render(
    <App
      repo={FIXTURE_REPO}
      queryClient={createQueryClient()}
      boardStore={store}
    />,
  ));
});

afterEach(() => {
  unsubscribe();
  window.location.hash = "";
  unmount();
});

describe("busyBoard on the board", () => {
  it("renders 300 cards and moves card-001 to In Progress, changing only two column lists", async () => {
    await waitFor(() => {
      expect(screen.getAllByTestId("board-card")).toHaveLength(CARD_COUNT);
      const moved = screen
        .getByTestId(`board-column-${BoardColumn.InProgress}`)
        .querySelector(`[data-card-id="run:${MOVED}"]`);
      expect(moved).not.toBeNull();
    });

    const columns = Object.values(BoardColumn).map((id) =>
      screen.getByTestId(`board-column-${id}`),
    );
    const perColumn = columns.map(
      (column) => within(column).queryAllByTestId("board-card").length,
    );
    expect(perColumn.reduce((sum, n) => sum + n, 0)).toBe(CARD_COUNT);
    for (const card of screen.getAllByTestId("board-card")) {
      expect(columns.some((column) => column.contains(card))).toBe(true);
    }

    // DOM nodes survive re-renders, so identity is read off the store transitions.
    const moves = transitions.filter(
      ({ state, prev }) =>
        prev.runs.has(MOVED) && state.runs.get(MOVED) !== prev.runs.get(MOVED),
    );
    expect(moves).toHaveLength(1);
    const { state, prev } = moves[0]!;

    expect(state.columns.todo).not.toBe(prev.columns.todo);
    expect(state.columns.inProgress).not.toBe(prev.columns.inProgress);
    expect(state.columns.done).toBe(prev.columns.done);
    expect(state.runs.size).toBe(prev.runs.size);
    for (const [branch, run] of state.runs) {
      if (branch === MOVED) continue;
      expect(run).toBe(prev.runs.get(branch));
    }
    expect(state.issues).toBe(prev.issues);
  });
});
