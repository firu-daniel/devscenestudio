// Hash routing keeps browser mode's `?scenario=` intact before the `#` (07 §2 row 24).
import { lazy, Suspense } from "react";
import { createHashRouter } from "react-router";
import type { RepoId } from "../shared/domain/repo";
import { BoardScreen } from "./features/board/BoardScreen";
import { BOARD_PATH, RUN_DETAIL_ROUTE } from "./features/run-detail/paths";

// The detail screen is its own chunk, so markdown-it and DOMPurify load with it and not with the
// board (07 §1 Q5 "lazy-loaded with the detail screen"; 07 §4.1 step 7 "lazy detail chunk").
// Nothing statically imported may import `markdown/` or `RunDetail*`, or the split collapses.
// Declared inside the factory: a module-level component here trips react-refresh's
// only-export-components; App creates the router once, so it is one lazy component per router.
export function createAppRouter(repo: RepoId) {
  const RunDetailRoute = lazy(() =>
    import("./features/run-detail/RunDetailRoute").then((m) => ({
      default: m.RunDetailRoute,
    })),
  );
  return createHashRouter([
    { path: BOARD_PATH, element: <BoardScreen /> },
    {
      path: RUN_DETAIL_ROUTE,
      element: (
        <Suspense fallback={<p data-testid="run-detail-loading">Loading…</p>}>
          <RunDetailRoute repo={repo} />
        </Suspense>
      ),
    },
  ]);
}
