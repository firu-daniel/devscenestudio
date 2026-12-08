export const BOARD_PATH = "/";

export const RUN_DETAIL_ROUTE = "/run/:branch";

// Every link to the run detail is built here: branches contain `/`, which must stay inside the
// route's one `:branch` segment.
export function runDetailPath(branch: string): string {
  return `/run/${encodeURIComponent(branch)}`;
}
