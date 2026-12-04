### 2. `busyBoard`'s column-move `upsert` carries the same `updatedAt` as the snapshot card it replaces

**File:** `src/renderer/studio/fixtures/busy-board.ts` (`card`) — "updatedAt: isoMinutesBefore(i),"

In `card(i)`, card `i` gets `updatedAt: isoMinutesBefore(i)`, so card 0, the one the timed event moves, already has `isoMinutesBefore(0)`, which is `FIXTURE_NOW`. The only `runs.events` entry (`at: 1500`) upserts `{ ...card0, phase: RunPhase.Running, updatedAt: isoMinutesBefore(0) }`. The move therefore leaves `updatedAt` unchanged, although the event is meant to happen 1.5 s after the snapshot. In Electron, main's read-model would push the move with a newer timestamp. A board or detail screen that orders by `updatedAt` or shows "updated … ago" sees no change on the one live move this scenario plays. The `parkedRun` scenario avoids this, because its upsert (`isoMinutesBefore(0)`) is newer than its snapshot run (`isoMinutesBefore(5)`).

**Fix:** move every snapshot card back by one minute, so that the event's `isoMinutesBefore(0)` is strictly newer than every snapshot timestamp. In `card(i)`, change:

```ts
    updatedAt: isoMinutesBefore(i),
```

to:

```ts
    updatedAt: isoMinutesBefore(i + 1),
```

Leave the event in `busyBoard.runs.events` as it is. No assertion in `src/renderer/studio/fixtures/__tests__/scenarios.test.ts` or `src/renderer/studio/__tests__/fixture.test.ts` reads a card's `updatedAt`, so neither needs an edit. This fix edits no test file, so it runs no test; the full suite runs later, in the Run gates phase.

- **Deviations from plan:** Evidence downgrade on the whole-tree gate. `bash devscene-scripts/typecheck.sh` printed `FAIL: typecheck (exit 2)`. `npm run check` (`tsc -b && eslint . --max-warnings 0`) printed no error, and the wrapper's status only takes the format result when check returned 0, so exit 2 is `npm run format`'s. Prettier reported `All matched files use Prettier code style!` and then exited 2 on `EACCES: permission denied` for 11 root paths the run sandbox denies: `.bash_profile`, `.bashrc`, `.gitconfig`, `.gitmodules`, `.idea`, `.mcp.json`, `.profile`, `.ripgreprc`, `.vscode`, `.zprofile`, `.zshrc`. None of them is in this unit's change, which is one line in `src/renderer/studio/fixtures/busy-board.ts`. The Run gates phase's whole-tree `<typecheck_cmd>` run verifies the gate.
