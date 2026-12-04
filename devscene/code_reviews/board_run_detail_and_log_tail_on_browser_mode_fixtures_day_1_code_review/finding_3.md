### 3. `BoardItemId` restates the `BoardItemKind` literals instead of deriving them

**File:** `src/shared/domain/board.ts` (`BoardItemId`) — "export type BoardItemId = `run:${string}` | `issue:${number}`;"

The branch declares the board item kinds once, as the erasable `as const` enum `BoardItemKind` in `src/shared/domain/enums/board/board-item-kinds.ts`. That follows the `devscene/lessons.md` `## Code shape` rule. `BoardItemId` then writes the same two values out again as the literals `run` and `issue`, so the kind vocabulary now has two owners. `runItemId` / `issueItemId` would fail `tsc -b` if the enum's values changed, so nothing can silently drift. Still, the type is the one place the values are restated by hand.

**Fix:** derive the template-literal type from the enum:

```ts
export type BoardItemId =
  | `${typeof BoardItemKind.Run}:${string}`
  | `${typeof BoardItemKind.Issue}:${number}`;
```

`BoardItemKind` is already imported as a value in this file, so no import changes. The resulting type is identical. The fix edits no test file, so it runs no test. The full suite runs later, in the Run gates phase.
