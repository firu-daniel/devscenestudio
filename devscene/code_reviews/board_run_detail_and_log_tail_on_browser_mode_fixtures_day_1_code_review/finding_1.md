### 1. The preload's `getRunDetail` stub hands over an unfrozen value

**File:** `src/preload/preload.ts` (`studioApi`, member `getRunDetail`) — "message: \"getRunDetail is not implemented until Day 2.\","

`.claude/context/conventions.md` → `## The \`general\` layer` → **Preload** says the preload "exposes named, read-only capabilities only … and freezes the values it hands over". The existing `versions` member does this (`versions: Object.freeze({ … })`). The new `getRunDetail` stub resolves `err({ code, message })` with neither the `Result` nor its `error` object frozen. So the preload breaks its own rule for the one value it now returns.

The browser-mode adapter does freeze what it returns. `src/renderer/studio/fixture.ts` (`createFixtureStudio`, `getRunDetail`) wraps its answer in `freezeCopy(…)`, and `src/renderer/studio/__tests__/fixture.test.ts` ("resolves a deep-frozen value") checks that. The two `StudioApi` implementers therefore hand the renderer differently shaped guarantees for the same verb. No renderer code mutates the value today, so nothing breaks now. The rule is what keeps it that way when Day 2 replaces the stub.

**Fix:** freeze both the error object and the `Result`, the same way `versions` is frozen:

```ts
  getRunDetail: () =>
    Promise.resolve(
      Object.freeze(
        err(
          Object.freeze({
            code: RunDetailErrorCode.NotImplemented,
            message: "getRunDetail is not implemented until Day 2.",
          }),
        ),
      ),
    ),
```

Leave the rest of the file unchanged, including the `satisfies StudioApi` on the object literal. No test file covers the preload, so this fix runs no test. The whole-tree typecheck and the full suite run later, in the Run gates phase.

- **Deviations from plan:** The whole-tree typecheck was run and failed on a file outside this fix, so the fix rests on type-checking evidence from outside it. Command run: `bash devscene-scripts/typecheck.sh`. Verdict line: `FAIL: typecheck (exit 1)`. `tsc -b` and `prettier --check .` passed. ESLint reported one error: `src/renderer/features/board/ConnectionStatus.tsx` 8:11 `@typescript-eslint/switch-exhaustiveness-check` ("Cases not matched: \"connecting\" | undefined"). This fix changed only `src/preload/preload.ts`, and that error names neither the file nor any symbol it defines or changes. The Run gates phase's whole-tree typecheck run will confirm it.
