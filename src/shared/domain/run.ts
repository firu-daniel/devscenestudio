// A run's phase and the board column it lands in (07 §3.1 `domain/`;
// research/architecture-research/02-layered-architecture.md §2 "Domain" `columnOf`).
// Columns are copied from research/product-startup-research/05-harness-integration.md
// "Status → board column".
//
// `Run` and `Issue` are also the IPC-facing shape: main's adapters remap harness and `gh` JSON into
// them (07 §1 Q6 "remappers"), so there is no separate `RunView`/`IssueView`.
// research/architecture-research/03-reactive-data-flow.md §7's `provenance` and `conflict` fields
// are the trigger for a contract `RunView`.
import { BoardColumn } from "./enums/runs/board-columns";
import { RunPhase } from "./enums/runs/run-phases";
import type { RepoId } from "./repo";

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
  // The Issue the run was started from; `null` for a free-text prompt. The harness does not report
  // it yet (07 §6 asks for it); this type does not wait for that.
  readonly issue: number | null;
}

// No `default`: a phase added without a column fails `tsc -b` and `switch-exhaustiveness-check`.
export function columnOf(run: Pick<Run, "phase">): BoardColumn {
  switch (run.phase) {
    case RunPhase.Queued:
      return BoardColumn.Todo;
    case RunPhase.Running:
    case RunPhase.Paused:
    case RunPhase.Parked:
    case RunPhase.ParkLoop:
      return BoardColumn.InProgress;
    case RunPhase.Completed:
    case RunPhase.Done:
    case RunPhase.Failed:
    case RunPhase.Stopped:
      return BoardColumn.Done;
  }
}
