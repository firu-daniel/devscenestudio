import type { RepoId } from "../domain/repo";
import type { Result } from "../domain/result";
import type { RunDetail, RunDetailError } from "../domain/run-detail";
import type { RuntimeVersions } from "../domain/versions";
import type {
  IssuesEvent,
  LogLine,
  RunsEvent,
  Unsubscribe,
} from "./studio-live";

// The renderer's port to the outside world, reached only through getStudio(). Implemented by
// the preload (`window.studio`, src/preload/preload.ts) and by the browser-mode fixture
// (src/renderer/studio/fixture.ts).
export interface StudioApi {
  readonly versions: RuntimeVersions;
  // onRunsUpdated / onIssuesUpdated deliver `snapshot` on subscribe, then one-entity events
  // (07 §3.5); onLogLines delivers `log:lines` batches, the ring's backfill first (07 §2 row 6).
  // Each returns the closure that ends the subscription (07 §3.4, "Observer as `subscribe → unsubscribe`").
  readonly onRunsUpdated: (
    repo: RepoId,
    cb: (event: RunsEvent) => void,
  ) => Unsubscribe;
  readonly onIssuesUpdated: (
    repo: RepoId,
    cb: (event: IssuesEvent) => void,
  ) => Unsubscribe;
  readonly onLogLines: (
    repo: RepoId,
    branch: string,
    cb: (lines: readonly LogLine[]) => void,
  ) => Unsubscribe;
  // The renderer's visibility report; only main's scheduler reads it (07 §2 row 5; 03 §6).
  readonly setVisible: (visible: boolean) => void;
  // The first verb that can fail: it returns a `Result` rather than throwing. Its reads land in
  // TanStack Query, never in the board store (07 §3.5).
  readonly getRunDetail: (
    repo: RepoId,
    branch: string,
  ) => Promise<Result<RunDetail, RunDetailError>>;
}
