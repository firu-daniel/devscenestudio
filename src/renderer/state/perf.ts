// The renderer's perf hooks (07 §4.1 step 10). Playwright reads them through `page.evaluate`;
// there is deliberately no `perf:mark` IPC channel. The only module that calls
// `performance.mark` or writes `window.__perf`.

const BOARD_POPULATED = "board-populated";

// Once per page: the mark itself is the guard, so there is no module state to reset.
export function markBoardPopulated(): void {
  if (performance.getEntriesByName(BOARD_POPULATED, "mark").length === 0) {
    performance.mark(BOARD_POPULATED);
  }
}

export function countLogTailFrame(): void {
  (window.__perf ??= { logTailFrames: 0 }).logTailFrames += 1;
}
