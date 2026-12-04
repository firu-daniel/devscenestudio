import type { RunDetailErrorCode } from "./enums/runs/run-detail-error-codes";
import type { Issue } from "./issue";
import type { Run } from "./run";

// For now, the run plus the Issue it was started from.
export interface RunDetail {
  readonly run: Run;
  readonly issue: Issue | null;
}

export interface RunDetailError {
  readonly code: RunDetailErrorCode;
  readonly message: string;
}
