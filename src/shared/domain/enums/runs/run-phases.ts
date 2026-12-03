// Phase literals are copied from research/product-startup-research/05-harness-integration.md
// "Status → board column", which the harness owns; `park_loop` is the harness's spelling.
export const RunPhase = {
  Queued: "queued",
  Running: "running",
  Paused: "paused",
  Parked: "parked",
  ParkLoop: "park_loop",
  Failed: "failed",
  Completed: "completed",
  Stopped: "stopped",
  Done: "done",
} as const;
export type RunPhase = (typeof RunPhase)[keyof typeof RunPhase];
