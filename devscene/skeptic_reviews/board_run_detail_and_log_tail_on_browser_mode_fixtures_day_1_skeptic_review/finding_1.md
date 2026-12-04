### 1. `ConnectionStatus`'s `tone` switch fails `@typescript-eslint/switch-exhaustiveness-check`, so `npm run check` is red on the branch

**File:** `src/renderer/features/board/ConnectionStatus.tsx` (`tone`): `function tone(state: ConnectionState | undefined): string {` / `default:\n      return "bg-gray-400";`

**Problem.** `tone` switches over `ConnectionState | undefined`. `ConnectionState` (`src/shared/domain/enums/live/connection-states.ts`) has four values: `connecting`, `live`, `reconnecting` and `stale`. The switch names three of them and sends `connecting` and `undefined` through a `default`. `eslint.config.js` sets `"@typescript-eslint/switch-exhaustiveness-check": "error"`, and `.claude/context/conventions.md` → `## Code shape (every layer)` says "A `switch` over a union is exhaustive". The rule does not count `default` as covering the missing union members, so ESLint reports:

```
src/renderer/features/board/ConnectionStatus.tsx 8:11  @typescript-eslint/switch-exhaustiveness-check
Switch is not exhaustive. Cases not matched: "connecting" | undefined
```

`npm run check` runs `tsc -b` and then `eslint . --max-warnings 0`, so this one error turns the whole gate red. CI's `checks` job and the Run gates phase both fail on it. A merge would ship a red `dev`.

**Why the earlier reviews did not catch it.** Every fix unit in the code-review loop hit this error: Finding 1, Finding 2 and Finding 3 each record `bash devscene-scripts/typecheck.sh` → `FAIL: typecheck (exit 1)` with exactly this message in their "Deviations from plan" note. They logged it as an evidence downgrade outside their own diff, and nobody filed it as a finding. Nothing since then has touched the file: it was last changed in the Task 13 commit (`e0051f4`). The defect is therefore still on the branch tip, and none of the committed reviews has a fix item for it.

**Fix.** Name every case and drop the `default`. Rendering stays the same: `connecting` and an absent status are still grey.

```tsx
function tone(state: ConnectionState | undefined): string {
  switch (state) {
    case ConnectionState.Live:
      return "bg-green-500";
    case ConnectionState.Reconnecting:
    case ConnectionState.Stale:
      return "bg-amber-500";
    case ConnectionState.Connecting:
    case undefined:
      return "bg-gray-400";
  }
}
```

Leave the rest of the file unchanged. `undefined` and the four string literals are all unit types, so `tsc` treats the switch as exhaustive and the declared `string` return type needs no fallthrough `return`. No test file is edited, so this fix runs no test. The whole-tree typecheck (which includes ESLint) and the full suite run later, in the Run gates phase.
