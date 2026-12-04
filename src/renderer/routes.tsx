// Hash routing keeps browser mode's `?scenario=` intact before the `#` (07 §2 row 24).
import { createHashRouter } from "react-router";
import type { RepoId } from "../shared/domain/repo";
import { BoardScreen } from "./features/board/BoardScreen";
import { RunDetailRoute } from "./features/run-detail/RunDetailRoute";
import { BOARD_PATH, RUN_DETAIL_ROUTE } from "./features/run-detail/paths";

export function createAppRouter(repo: RepoId) {
  return createHashRouter([
    { path: BOARD_PATH, element: <BoardScreen /> },
    { path: RUN_DETAIL_ROUTE, element: <RunDetailRoute repo={repo} /> },
  ]);
}
