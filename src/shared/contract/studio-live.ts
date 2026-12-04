// Push messages main sends the renderer's live mirror (research/architecture-research/03-reactive-data-flow.md §8).
// `snapshot` replaces the whole mirror; `upsert`/`remove` replace one entity (07 §3.5).
// One message type per topic channel (03 TL;DR: `runs:updated`, `issues:updated`, `log:lines`),
// not an event bus (07 §1 row 6).
// Payloads are the domain `Run`/`Issue`; there is no `RunView` (see src/shared/domain/run.ts header).
import type { ConnectionState } from "../domain/enums/live/connection-states";
import type { LiveEventKind } from "../domain/enums/live/live-event-kinds";
import type { LiveSource } from "../domain/enums/live/live-sources";
import type { Issue } from "../domain/issue";
import type { Run } from "../domain/run";

export type LiveEvent<T, Id> =
  | {
      readonly kind: typeof LiveEventKind.Snapshot;
      readonly items: readonly T[];
    }
  | { readonly kind: typeof LiveEventKind.Upsert; readonly item: T }
  | { readonly kind: typeof LiveEventKind.Remove; readonly id: Id }
  | {
      readonly kind: typeof LiveEventKind.Status;
      readonly source: LiveSource;
      readonly state: ConnectionState;
      // ISO-8601 with an offset, as `Run.updatedAt`.
      readonly since: string;
    };

// Id is the run's `branch`.
export type RunsEvent = LiveEvent<Run, string>;

// Id is the Issue `number`.
export type IssuesEvent = LiveEvent<Issue, number>;

// `seq` is main's per-run line number, keeping keys stable across backfill and appends (07 §3.5).
// The `skipped` form is the truncation marker for a batch over the 500-line cap (03 §5.3);
// there is no `reset` message (07 §2 row 6).
export type LogLine =
  | { readonly seq: number; readonly text: string }
  | { readonly seq: number; readonly skipped: number };

export type Unsubscribe = () => void;
