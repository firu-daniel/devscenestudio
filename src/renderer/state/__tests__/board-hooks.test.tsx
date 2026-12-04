import { QueryClientProvider } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StudioApi } from "../../../shared/contract/studio-api";
import type {
  IssuesEvent,
  RunsEvent,
} from "../../../shared/contract/studio-live";
import { issueItemId, runItemId } from "../../../shared/domain/board";
import { BoardItemKind } from "../../../shared/domain/enums/board/board-item-kinds";
import { LiveEventKind } from "../../../shared/domain/enums/live/live-event-kinds";
import { BoardColumn } from "../../../shared/domain/enums/runs/board-columns";
import { RunDetailErrorCode } from "../../../shared/domain/enums/runs/run-detail-error-codes";
import { RunPhase } from "../../../shared/domain/enums/runs/run-phases";
import type { Issue } from "../../../shared/domain/issue";
import type { RepoId } from "../../../shared/domain/repo";
import { err } from "../../../shared/domain/result";
import type { Run } from "../../../shared/domain/run";
import { installStudio } from "../../studio/studio";
import {
  useBoardItem,
  useBoardLive,
  useBoardPopulated,
  useColumn,
} from "../board-hooks";
import { createBoardStore } from "../board-store";
import type { BoardStore } from "../board-store";
import { BoardStoreContext, useBoardStoreApi } from "../board-store-context";
import { createQueryClient, runDetailQueryKey } from "../query-client";

const REPO = "owner/repo" as RepoId;
const SINCE = "2026-12-04T10:00:00+00:00";

function run(branch: string, phase: RunPhase = RunPhase.Queued): Run {
  return {
    repo: REPO,
    branch,
    phase,
    updatedAt: SINCE,
    openQuestions: 0,
    pr: null,
    issue: null,
  };
}

function issue(number: number, title = `Issue ${number}`): Issue {
  return { repo: REPO, number, title, url: `https://example.test/${number}` };
}

interface Fake {
  readonly api: StudioApi;
  readonly onRunsUpdated: ReturnType<typeof vi.fn>;
  readonly onIssuesUpdated: ReturnType<typeof vi.fn>;
  readonly offRuns: ReturnType<typeof vi.fn>;
  readonly offIssues: ReturnType<typeof vi.fn>;
  readonly setVisible: ReturnType<typeof vi.fn>;
  runs(event: RunsEvent): void;
  issues(event: IssuesEvent): void;
}

function fakeStudio(): Fake {
  let runsCb: ((event: RunsEvent) => void) | undefined;
  let issuesCb: ((event: IssuesEvent) => void) | undefined;
  const offRuns = vi.fn();
  const offIssues = vi.fn();
  const onRunsUpdated = vi.fn(
    (_repo: RepoId, cb: (event: RunsEvent) => void) => {
      runsCb = cb;
      return offRuns;
    },
  );
  const onIssuesUpdated = vi.fn(
    (_repo: RepoId, cb: (event: IssuesEvent) => void) => {
      issuesCb = cb;
      return offIssues;
    },
  );
  const setVisible = vi.fn<(visible: boolean) => void>();
  const api: StudioApi = {
    versions: { electron: "0", chrome: "0", node: "0" },
    onRunsUpdated,
    onIssuesUpdated,
    onLogLines: () => () => {},
    setVisible,
    getRunDetail: () =>
      Promise.resolve(
        err({ code: RunDetailErrorCode.NotFound, message: "not found" }),
      ),
  };
  return {
    api,
    onRunsUpdated,
    onIssuesUpdated,
    offRuns,
    offIssues,
    setVisible,
    runs(event) {
      if (!runsCb) throw new Error("onRunsUpdated was not subscribed");
      const cb = runsCb;
      act(() => cb(event));
    },
    issues(event) {
      if (!issuesCb) throw new Error("onIssuesUpdated was not subscribed");
      const cb = issuesCb;
      act(() => cb(event));
    },
  };
}

let store: BoardStore;
let client: QueryClient;
let fake: Fake;

function wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={client}>
      <BoardStoreContext value={store}>{children}</BoardStoreContext>
    </QueryClientProvider>
  );
}

function stubVisibility(state: DocumentVisibilityState): void {
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => state,
  });
}

beforeEach(() => {
  store = createBoardStore();
  client = createQueryClient();
  fake = fakeStudio();
  installStudio(fake.api);
});

afterEach(() => {
  Reflect.deleteProperty(document, "visibilityState");
  client.clear();
});

describe("useBoardLive", () => {
  it("subscribes both topics with the repo and mirrors events into the store", () => {
    renderHook(() => useBoardLive(REPO), { wrapper });
    expect(fake.onRunsUpdated).toHaveBeenCalledTimes(1);
    expect(fake.onRunsUpdated).toHaveBeenCalledWith(REPO, expect.any(Function));
    expect(fake.onIssuesUpdated).toHaveBeenCalledTimes(1);
    expect(fake.onIssuesUpdated).toHaveBeenCalledWith(
      REPO,
      expect.any(Function),
    );

    const a = run("a");
    fake.runs({ kind: LiveEventKind.Snapshot, items: [a] });
    const one = issue(1);
    fake.issues({ kind: LiveEventKind.Snapshot, items: [one] });
    expect(store.getState().runs.get("a")).toBe(a);
    expect(store.getState().issues.get(1)).toBe(one);
  });

  it("invalidates the upserted run's runDetail query", () => {
    const keyA = runDetailQueryKey(REPO, "a");
    const keyB = runDetailQueryKey(REPO, "b");
    client.setQueryData(keyA, { branch: "a" });
    client.setQueryData(keyB, { branch: "b" });
    renderHook(() => useBoardLive(REPO), { wrapper });

    fake.runs({ kind: LiveEventKind.Upsert, item: run("a") });
    expect(client.getQueryState(keyA)?.isInvalidated).toBe(true);
    expect(client.getQueryState(keyB)?.isInvalidated).toBe(false);
  });

  it("calls both unsubscribes on unmount", () => {
    const { unmount } = renderHook(() => useBoardLive(REPO), { wrapper });
    expect(fake.offRuns).not.toHaveBeenCalled();
    expect(fake.offIssues).not.toHaveBeenCalled();
    unmount();
    expect(fake.offRuns).toHaveBeenCalledTimes(1);
    expect(fake.offIssues).toHaveBeenCalledTimes(1);
  });

  it("reports visibility on mount and on every visibilitychange", () => {
    stubVisibility("hidden");
    const { unmount } = renderHook(() => useBoardLive(REPO), { wrapper });
    expect(fake.setVisible).toHaveBeenLastCalledWith(false);

    stubVisibility("visible");
    document.dispatchEvent(new Event("visibilitychange"));
    expect(fake.setVisible).toHaveBeenLastCalledWith(true);

    const calls = fake.setVisible.mock.calls.length;
    unmount();
    document.dispatchEvent(new Event("visibilitychange"));
    expect(fake.setVisible).toHaveBeenCalledTimes(calls);
  });
});

describe("useColumn", () => {
  it("returns the same array across an event that does not touch its column", () => {
    renderHook(() => useBoardLive(REPO), { wrapper });
    fake.runs({
      kind: LiveEventKind.Snapshot,
      items: [run("a"), run("b", RunPhase.Running)],
    });
    const { result } = renderHook(() => useColumn(BoardColumn.Todo), {
      wrapper,
    });
    const before = result.current;
    expect(before).toEqual([runItemId("a")]);

    fake.runs({
      kind: LiveEventKind.Upsert,
      item: run("b", RunPhase.Paused),
    });
    expect(result.current).toBe(before);
  });
});

describe("useBoardItem", () => {
  it("keeps its object across another entity's event and replaces it on its own upsert", () => {
    renderHook(() => useBoardLive(REPO), { wrapper });
    fake.runs({ kind: LiveEventKind.Snapshot, items: [run("a"), run("b")] });
    fake.issues({ kind: LiveEventKind.Snapshot, items: [issue(1)] });

    const { result } = renderHook(() => useBoardItem(runItemId("a")), {
      wrapper,
    });
    const before = result.current;
    expect(before).toEqual({ kind: BoardItemKind.Run, run: run("a") });

    fake.runs({ kind: LiveEventKind.Upsert, item: run("b", RunPhase.Running) });
    fake.issues({ kind: LiveEventKind.Upsert, item: issue(1, "Renamed") });
    expect(result.current).toBe(before);

    const a = run("a", RunPhase.Running);
    fake.runs({ kind: LiveEventKind.Upsert, item: a });
    expect(result.current).not.toBe(before);
    expect(result.current).toEqual({ kind: BoardItemKind.Run, run: a });
  });

  it("selects an Issue item, and undefined for an id with no entity", () => {
    renderHook(() => useBoardLive(REPO), { wrapper });
    const one = issue(1);
    fake.issues({ kind: LiveEventKind.Snapshot, items: [one] });

    const { result } = renderHook(() => useBoardItem(issueItemId(1)), {
      wrapper,
    });
    expect(result.current).toEqual({ kind: BoardItemKind.Issue, issue: one });

    const missing = renderHook(() => useBoardItem(runItemId("none")), {
      wrapper,
    });
    expect(missing.result.current).toBeUndefined();
  });
});

describe("useBoardPopulated", () => {
  it("turns true only after both snapshots", () => {
    renderHook(() => useBoardLive(REPO), { wrapper });
    const { result } = renderHook(() => useBoardPopulated(), { wrapper });
    expect(result.current).toBe(false);

    fake.runs({ kind: LiveEventKind.Snapshot, items: [run("a")] });
    expect(result.current).toBe(false);

    fake.issues({ kind: LiveEventKind.Snapshot, items: [] });
    expect(result.current).toBe(true);
  });
});

describe("useBoardStoreApi", () => {
  it("throws outside the provider", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useBoardStoreApi())).toThrow(
      "BoardStoreContext is missing: App provides the board store.",
    );
    quiet.mockRestore();
  });
});
