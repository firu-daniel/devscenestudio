### Task 2 — Set the `CSP` constant to the 05 §4 value with Trusted Types

**Goal:** Make `CSP` in `src/main/window/csp.ts` the production policy that 05 §4 and the task prompt fix, with `require-trusted-types-for 'script'` and the two Studio policy names. The renderer's single HTML sink is then enforced at runtime, and the corpus runs against the real policy.

**Where this layer stops.** This task changes the string and the file's header comment. Nothing else in `src/main` changes: no `hardening.ts`, no `app://`, no header from main. Those are Day 2 work (07 §4.2). The file keeps **no imports**, because `vite.config.ts` imports it (07 §2 row 21; `.claude/context/main.md` `## Window and renderer security`). It already reaches the production build's `<meta>` tag through `vite.config.ts` (`cspMeta`), unchanged. **Task 11** serves it as the `vite preview` header and derives the dev-only relaxed CSP from it. **Task 10**'s corpus spec imports `CSP` and asserts the preview document carries exactly this string. The two policy names `studio-html` and `studio-purify` are the ones **Task 3**'s `src/renderer/markdown/policy.ts` claims. The constant must list exactly those two, with no `'allow-duplicates'`.

### Targets

- `src/main/window/csp.ts`: the constant and its header comment.
- `src/main/window/__tests__/csp.test.ts` (new): a regression test of the directives the pipeline relies on.

**Work:**

- [ ] `csp.ts`: set `CSP` to exactly this value, keeping the existing `[...].join("; ")` shape with one directive per array entry: `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types studio-html studio-purify`. Rewrite the header comment to say three things. It is the 05 §4 policy. `trusted-types` lists the two policies `src/renderer/markdown/policy.ts` creates, so a third `createPolicy` or a duplicate throws. `vite preview` serves it as a header and the production build still puts it in a `<meta>` until Day 2 serves it from `app://` and drops the meta. Keep "No imports: build tooling reads this file too."
- [ ] `__tests__/csp.test.ts` (new; Vitest `node` project, APIs imported from `"vitest"`): split `CSP` on `"; "` into directives and assert the following. Each directive name appears once. `require-trusted-types-for` is exactly `'script'`. `trusted-types` lists exactly `studio-html studio-purify` and no `'allow-duplicates'`. `script-src` and `style-src` are exactly `'self'`. No directive contains `'unsafe-inline'`, `'unsafe-eval'` or `*`. `connect-src` is `'none'`. `img-src` is `'self' data:`. These are the directives whose loosening would let the corpus pass against a weaker policy (05 §5 "Corpus runs against a weaker CSP than the app").

**Verification:**

- `bash devscene-scripts/test.sh src/main/window/__tests__/csp.test.ts` passes.
- `src/main/window/csp.ts` still has no `import` statement.
- `bash devscene-scripts/typecheck.sh` reports no error in either target. Errors that name only renderer files are Task 1's accepted red window.
  - **Deviations from plan:** `bash devscene-scripts/typecheck.sh` ran from the repository root with the verdict `FAIL: typecheck (exit 2)`. Its `tsc -b` step failed with two TS2322/TS2345 errors, at `src/renderer/features/run-detail/__tests__/RunDetailScreen.test.tsx` (62,32) and `src/renderer/studio/fixture.ts` (153,13). Both say `Issue` is missing `body` against `IssueDetail` in `RunDetail.issue`. Neither error is in this unit's change: both are renderer files that Task 1's `IssueDetail` change left behind, which is the accepted red window. No error names `src/main/window/csp.ts` or `src/main/window/__tests__/csp.test.ts`. The script chains `tsc -b && eslint`, so ESLint did not run over either target, and that half of the claim rests on nothing executed. `prettier --check .` did run, and it passed. The Run gates phase's whole-tree `bash devscene-scripts/typecheck.sh` run verifies this. Separately, `bash devscene-scripts/test.sh src/main/window/__tests__/csp.test.ts` passed with 1 file and 6 tests. The "no `import` statement" claim rests on reading the written file, not on a command.
