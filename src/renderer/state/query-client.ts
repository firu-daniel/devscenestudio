// Requested data only: TanStack Query over `getStudio()` reads; pushed data stays in the board
// store (07 §3.5).
import { QueryClient } from "@tanstack/react-query";
import type { RunsEvent } from "../../shared/contract/studio-live";
import { LiveEventKind } from "../../shared/domain/enums/live/live-event-kinds";
import type { RepoId } from "../../shared/domain/repo";

// Defaults from research/architecture-research/03-reactive-data-flow.md §3.1 (07 §2 row 11).
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { networkMode: "always", retry: 1, staleTime: 30_000 },
    },
  });
}

export function runDetailQueryKey(repo: RepoId, branch: string) {
  return ["runDetail", repo, branch] as const;
}

// The one bridge between pushed and requested data (07 §3.5): an upsert or remove of run X
// invalidates X's `runDetail` query. Call it after `applyRunsEvent` for every runs event.
export function invalidateRunDetailOnRunsEvent(
  client: QueryClient,
  repo: RepoId,
  event: RunsEvent,
): void {
  switch (event.kind) {
    case LiveEventKind.Upsert:
      void client.invalidateQueries({
        queryKey: runDetailQueryKey(repo, event.item.branch),
      });
      return;
    case LiveEventKind.Remove:
      void client.invalidateQueries({
        queryKey: runDetailQueryKey(repo, event.id),
      });
      return;
    case LiveEventKind.Snapshot:
    case LiveEventKind.Status:
      return;
  }
}
