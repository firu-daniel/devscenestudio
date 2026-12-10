### 1. The navigation-denial spec waits on `will-navigate`, which Electron never emits for a navigation the policy cancels

**File:** `tests/e2e/electron/launch.spec.ts` (test "the session policy denies a navigation away from the app") — "contents.once(\"will-navigate\", (details) =>"

**Problem.** PR #40's `checks` workflow (run 48378225778, job `e2e-electron`), run after round 1's fix, fails this test on the first attempt and on the Playwright retry with `Test timeout of 30000ms exceeded` inside the test's `app.evaluate`. The user reproduced it locally, so it is not CI-specific.

The test registers `contents.once("will-navigate", …)` in the main process, triggers `location.href = "https://example.com/"` through `contents.executeJavaScript`, and then awaits the `decided` promise. The user's probe of the `webContents` events shows that Electron emits `will-frame-navigate` first. `applySessionPolicy`'s guard cancels the navigation there (`prevented=true`), and Electron then does not emit `will-navigate` at all. The `decided` promise therefore never resolves, and `app.evaluate` hangs until the test timeout. The probe also shows the hardening works: the page stays on `app://studio/index.html`, the renderer still answers `executeJavaScript`, and the board is still present.

Verified in the current tree:

- `src/main/window/hardening.ts` (`applySessionPolicy`, inside the `web-contents-created` handler) — "contents.on(\"will-frame-navigate\", guard(contents, \"will-frame-navigate\"));": the same `guard` is attached to `will-navigate`, `will-frame-navigate` and `will-redirect`. For `https://example.com/` it calls `details.preventDefault()`. So whichever event Electron emits first is where the navigation is cancelled.
- The spec's comment above the listener — "Registered after applySessionPolicy's guard (attached at web-contents-created), so" — is still right about listener order. But it implies `will-navigate` reaches this listener, and it does not.
- In this repo's Electron 45.6.2 (`node_modules/electron/electron.d.ts`), `will-frame-navigate`'s listener takes `details: Event<WebContentsWillFrameNavigateEventParams>`. That type carries `url: string` and `isMainFrame: boolean`, and `Event<…>` adds `readonly defaultPrevented: boolean`. The swap therefore type-checks with the existing `details.url` / `details.defaultPrevented` reads, and `details.isMainFrame` is available.

Round 1's plan (`devscene/user_reviews/main_feat_hardened_window_and_app_protocol_fix_plan/finding_1.md`) made two wrong claims. It assumed `will-navigate` fires before the guard decides, and it said a cancelled navigation is logged twice. Only `will-frame-navigate` fires. Nothing in this round changes that round-1 file. It is a record.

**Fix — in the spec only.**

1. In the test "the session policy denies a navigation away from the app", inside the `app.evaluate` callback, listen on `will-frame-navigate` instead of `will-navigate`. Also capture `isMainFrame`:

   ```ts
   const decided = new Promise<{
     url: string;
     prevented: boolean;
     isMainFrame: boolean;
   }>((resolve) => {
     contents.once("will-frame-navigate", (details) =>
       resolve({
         url: details.url,
         prevented: details.defaultPrevented,
         isMainFrame: details.isMainFrame,
       }),
     );
   });
   ```

2. Replace the two-line comment directly above `const decided` ("Registered after applySessionPolicy's guard (attached at web-contents-created), so / by the time this listener runs the guard has already decided."). The new comment must name `will-frame-navigate` and say why `will-navigate` is not used. For example:

   ```ts
   // Electron emits will-frame-navigate before will-navigate. applySessionPolicy's guard
   // (attached at web-contents-created, so before this listener) cancels the navigation
   // there, and Electron then never emits will-navigate, so this waits on will-frame-navigate.
   ```

   Keep the comment above `const result` ("Main decides the navigation, so the result is read in main. …"). It is still accurate.

3. After the existing `expect(result.prevented).toBe(true);`, add `expect(result.isMainFrame).toBe(true);`. Leave the other assertions (`result.url`, `result.urlAfter` against `ON_ENTRY`, `result.boardPresent`) unchanged.

**Do not change:**
- `src/main/window/hardening.ts`. Its `will-navigate` guard stays as defence in depth.
- The test "the session policy denies window-open and permissions".
- Any other test in the file.

**What proves this fix.** The unit's typecheck covers the spec's types, because `tests/tsconfig.json` is in `tsc -b`. The harness gate does not run Playwright (`.claude/context/tests.md` `## Done`: "Playwright specs run outside the harness test gate"). Only two runs prove the behaviour: this PR's `e2e-electron` CI job (`.github/workflows/checks.yml`), or the owner's local `npm run build && npm run test:electron`. The unit records that the spec is unproven until one of those runs, and it does not claim a pass.

**Deviations from plan:** None in the code. On evidence: `bash devscene-scripts/typecheck.sh` (`tsc -b`, eslint, prettier --check) ran and passed, which covers the spec's types. The spec's behaviour was not run here, because Playwright is outside the harness test gate. It stays unproven until this PR's `e2e-electron` CI job or the owner's local `npm run build && npm run test:electron` runs it.
