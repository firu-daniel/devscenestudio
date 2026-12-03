import type { RepoId } from "../domain/repo";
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
  // Each delivers `snapshot` on subscribe, then one-entity events (07 §3.5), and returns the
  // closure that ends the subscription (07 §3.4, "Observer as `subscribe → unsubscribe`").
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
}
