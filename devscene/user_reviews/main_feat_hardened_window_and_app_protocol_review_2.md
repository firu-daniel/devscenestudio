1. The `e2e-electron` check still fails on PR #40, now in the rewritten navigation test.

**What happened.** The PR's `checks` workflow (run 48378225778, job `e2e-electron`) ran after round 1's fix. 16 tests passed and 1 failed, on the first attempt and on the Playwright retry: `tests/e2e/electron/launch.spec.ts:131`, "the session policy denies a navigation away from the app". It fails with `Test timeout of 30000ms exceeded` inside the `app.evaluate` at line 139. The same failure reproduces locally on the owner's Mac (`npm run build`, then `npx playwright test --project=electron -g "navigation away"`), so it is not CI-specific.

**Cause, confirmed locally.** I ran a throwaway probe spec against this branch's build that logged the window's `webContents` events around `location.href = "https://example.com/"`. The output was:

```
did-start-navigation https://example.com/
will-frame-navigate https://example.com/ main=true prevented=true
exec-navigate resolved true
did-stop-loading
url=app://studio/index.html isLoading=false
exec-after resolved 2
exec-board resolved true
```

`will-navigate` never fired. Electron emits `will-frame-navigate` first; `applySessionPolicy`'s guard cancels the navigation there, and Electron then does not emit `will-navigate` at all. The test's `contents.once("will-navigate", …)` promise therefore never resolves, and `app.evaluate` hangs until the test timeout. The hardening is correct: the navigation is blocked, the page stays on `app://studio/index.html`, the renderer keeps answering `executeJavaScript`, and the board is still present.

Round 1's fix plan (`devscene/user_reviews/main_feat_hardened_window_and_app_protocol_fix_plan/finding_1.md`) got two claims wrong. It assumed `will-navigate` fires before the guard decides, and it said a cancelled navigation is logged twice (`will-navigate`, then `will-frame-navigate`). Only `will-frame-navigate` fires.

**Fix, verified locally.** In the new test, wait on `will-frame-navigate` instead of `will-navigate`: `contents.once("will-frame-navigate", (details) => …)`. With that one change, all 17 tests in `npx playwright test --project=electron` pass on the owner's Mac. Also:
- Correct the comment above the listener so it names `will-frame-navigate` and says why `will-navigate` does not fire for a navigation the policy cancels.
- Optionally assert `details.isMainFrame` is `true` in the result.
- Do not change `src/main/window/hardening.ts`. Its `will-navigate` guard stays as defence in depth. Do not change the window-open/permissions test either.

Only this PR's `e2e-electron` CI job, or a local `npm run build && npm run test:electron` on the owner's Mac, proves the fix. The harness gate does not run Playwright, so the plan must say so.
