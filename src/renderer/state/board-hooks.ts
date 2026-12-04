// The board store's React seam (07 §3.1 `state/`, §3.5): one live subscription per topic, and
// per-id and per-column selectors whose result keeps its identity while its slice is unchanged.
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useStore } from "zustand";
import { parseBoardItemId } from "../../shared/domain/board";
import type { BoardItemId } from "../../shared/domain/board";
import { BoardItemKind } from "../../shared/domain/enums/board/board-item-kinds";
import type { BoardColumn } from "../../shared/domain/enums/runs/board-columns";
import type { Issue } from "../../shared/domain/issue";
import type { RepoId } from "../../shared/domain/repo";
import type { Run } from "../../shared/domain/run";
import { getStudio } from "../studio/studio";
import { applyIssuesEvent, applyRunsEvent } from "./board-store";
import type { BoardState } from "./board-store";
import { useBoardStoreApi } from "./board-store-context";
import { invalidateRunDetailOnRunsEvent } from "./query-client";

export type BoardItem =
  | { readonly kind: typeof BoardItemKind.Run; readonly run: Run }
  | { readonly kind: typeof BoardItemKind.Issue; readonly issue: Issue };

// Mount once for the whole app. The renderer never polls: main pushes, and only reads the
// visibility reported here (07 §2 row 5).
export function useBoardLive(repo: RepoId): void {
  const store = useBoardStoreApi();
  const client = useQueryClient();
  useEffect(() => {
    const studio = getStudio();
    const offRuns = studio.onRunsUpdated(repo, (event) => {
      applyRunsEvent(store, event);
      invalidateRunDetailOnRunsEvent(client, repo, event);
    });
    const offIssues = studio.onIssuesUpdated(repo, (event) => {
      applyIssuesEvent(store, event);
    });
    const reportVisibility = () => {
      studio.setVisible(document.visibilityState === "visible");
    };
    reportVisibility();
    document.addEventListener("visibilitychange", reportVisibility);
    return () => {
      offRuns();
      offIssues();
      document.removeEventListener("visibilitychange", reportVisibility);
    };
  }, [repo, store, client]);
}

export function useColumn(id: BoardColumn): readonly BoardItemId[] {
  return useStore(useBoardStoreApi(), (s) => s.columns[id]);
}

// 07's `useRunCard`, widened to Issues.
export function useBoardItem(id: BoardItemId): BoardItem | undefined {
  const store = useBoardStoreApi();
  const ref = parseBoardItemId(id);
  const run = useStore(store, (s) =>
    ref.kind === BoardItemKind.Run ? s.runs.get(ref.branch) : undefined,
  );
  const issue = useStore(store, (s) =>
    ref.kind === BoardItemKind.Issue ? s.issues.get(ref.number) : undefined,
  );
  return useMemo((): BoardItem | undefined => {
    if (run !== undefined) {
      return { kind: BoardItemKind.Run, run };
    }
    if (issue !== undefined) {
      return { kind: BoardItemKind.Issue, issue };
    }
    return undefined;
  }, [run, issue]);
}

export function useConnectionStatus(): BoardState["connection"] {
  return useStore(useBoardStoreApi(), (s) => s.connection);
}

// Both first snapshots applied; BoardScreen marks `board-populated` on it.
export function useBoardPopulated(): boolean {
  return useStore(useBoardStoreApi(), (s) => s.runsLoaded && s.issuesLoaded);
}
