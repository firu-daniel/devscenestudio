import type { StudioApi } from "../../../shared/contract/studio-api";
import type {
  IssuesEvent,
  LogLine,
  RunsEvent,
} from "../../../shared/contract/studio-live";
import type { LiveEventKind } from "../../../shared/domain/enums/live/live-event-kinds";
import { busyBoard } from "./busy-board";
import { empty } from "./empty";
import { parkedRun } from "./parked-run";
import { reconnecting } from "./reconnecting";
import { xssCorpus } from "./xss-corpus";

// Browser-mode scenarios, selected with `?scenario=<name>` and played by the player in
// `../fixture.ts`. Typed against the contract, so a contract change breaks them at `tsc -b`.
// Values every scenario shares live in `./common`, not here: this module imports every
// scenario module, so a value import back from it would be a runtime cycle.

// One step of a timeline: `at` is milliseconds after subscribe, non-decreasing within a timeline.
export interface Timed<T> {
  readonly at: number;
  readonly value: T;
}

// `items` is in the pattern so `SnapshotOf<E>["items"]` resolves for a generic `E` (TS2536 without it).
type SnapshotOf<E> = Extract<
  E,
  { readonly kind: typeof LiveEventKind.Snapshot; readonly items: unknown }
>;

// A topic's data: the items its `snapshot` carries, then its timed one-entity events (never a snapshot).
export interface LiveTrack<E> {
  readonly snapshot: SnapshotOf<E>["items"];
  readonly events: readonly Timed<Exclude<E, SnapshotOf<E>>>[];
}

export interface Scenario {
  readonly versions: StudioApi["versions"];
  readonly runs: LiveTrack<RunsEvent>;
  readonly issues: LiveTrack<IssuesEvent>;
  // Keyed by run branch: the `log:lines` batches `onLogLines(repo, branch, cb)` plays, the backfill first.
  readonly logs: Readonly<Record<string, readonly Timed<readonly LogLine[]>[]>>;
  // The Issue markdown bodies `getRunDetail` returns, keyed by Issue number. Requested data, so
  // never on the pushed `Issue` (07 §3.5). Untrusted text, rendered only by `SafeMarkdown`.
  readonly issueBodies: Readonly<Record<number, string>>;
}

export const DEFAULT_SCENARIO = "busyBoard";

// Key order is the order the unknown-scenario message lists them in.
export const scenarios: Readonly<Record<string, Scenario>> = {
  busyBoard,
  empty,
  parkedRun,
  reconnecting,
  xssCorpus,
};
