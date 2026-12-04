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

- **Deviations from plan:** Evidence downgrade on the whole-tree typecheck. Ran `bash devscene-scripts/typecheck.sh` from the checkout root; verdict line `FAIL: typecheck (exit 1)`. `tsc -b` passed and `prettier --check .` passed; the one failing check is `eslint . --max-warnings 0` → `src/renderer/features/board/ConnectionStatus.tsx` 8:11 `@typescript-eslint/switch-exhaustiveness-check` ("Cases not matched: \"connecting\" | undefined"). It lies outside this change: the file is in `src/renderer`, not edited here, and the rule names connection-status values, not `BoardItemId` or `BoardItemKind`. The Run gates phase's whole-tree typecheck run verifies it.
