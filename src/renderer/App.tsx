import { QueryClientProvider } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { RouterProvider } from "react-router";
import type { RepoId } from "../shared/domain/repo";
import { createAppRouter } from "./routes";
import { useBoardLive } from "./state/board-hooks";
import type { BoardStore } from "./state/board-store";
import { BoardStoreContext } from "./state/board-store-context";
import { getStudio } from "./studio/studio";
import { VersionsFooter } from "./ui/VersionsFooter";

// Outside the router, so the board subscription survives navigating to a run and back.
function BoardLive({ repo }: { repo: RepoId }) {
  useBoardLive(repo);
  return null;
}

export function App({
  repo,
  queryClient,
  boardStore,
}: {
  repo: RepoId;
  queryClient: QueryClient;
  boardStore: BoardStore;
}) {
  const [router] = useState(() => createAppRouter(repo));
  return (
    <QueryClientProvider client={queryClient}>
      <BoardStoreContext value={boardStore}>
        <BoardLive repo={repo} />
        <div className="flex min-h-screen flex-col">
          <div className="flex-1">
            <RouterProvider router={router} />
          </div>
          <VersionsFooter versions={getStudio().versions} />
        </div>
      </BoardStoreContext>
    </QueryClientProvider>
  );
}
