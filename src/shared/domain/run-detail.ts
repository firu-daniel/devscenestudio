import type { RunDetailErrorCode } from "./enums/runs/run-detail-error-codes";
import type { IssueDetail } from "./issue";
import type { Run } from "./run";

// The run plus the Issue it was started from, with that Issue's body.
export interface RunDetail {
  readonly run: Run;
  readonly issue: IssueDetail | null;
}

export interface RunDetailError {
  readonly code: RunDetailErrorCode;
  readonly message: string;
}
