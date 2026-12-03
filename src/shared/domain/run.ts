// A run's phase and the board column it lands in (07 §3.1 `domain/`;
// research/architecture-research/02-layered-architecture.md §2 "Domain" `columnOf`).
// Phase literals and their columns are copied from research/product-startup-research/05-harness-integration.md
// "Status → board column", which the harness owns; `park_loop` is the harness's spelling.
//
// `Run` and `Issue` are also the IPC-facing shape: main's adapters remap harness and `gh` JSON into
// them (07 §1 Q6 "remappers"), so there is no separate `RunView`/`IssueView`.
// research/architecture-research/03-reactive-data-flow.md §7's `provenance` and `conflict` fields
// are the trigger for a contract `RunView`.
import type { RepoId } from "./repo";

export const RUN_PHASES = [
  "queued",
  "running",
  "paused",
  "parked",
  "park_loop",
  "failed",
  "completed",
  "stopped",
  "done",
] as const;
export type RunPhase = (typeof RUN_PHASES)[number];

export const BOARD_COLUMNS = ["todo", "inProgress", "done"] as const;
export type BoardColumn = (typeof BOARD_COLUMNS)[number];

export interface RunPullRequest {
  readonly number: number;
  readonly url: string;
  readonly merged: boolean;
}

export interface Run {
  readonly repo: RepoId;
  readonly branch: string;
  readonly phase: RunPhase;
  // ISO-8601 with an offset.
  readonly updatedAt: string;
  readonly openQuestions: number;
  readonly pr: RunPullRequest | null;
}

// No `default`: a phase added without a column fails `tsc -b` and `switch-exhaustiveness-check`.
export function columnOf(run: Pick<Run, "phase">): BoardColumn {
  switch (run.phase) {
    case "queued":
      return "todo";
    case "running":
    case "paused":
    case "parked":
    case "park_loop":
      return "inProgress";
    case "completed":
    case "done":
    case "failed":
    case "stopped":
      return "done";
  }
}
