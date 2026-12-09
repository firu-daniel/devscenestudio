1. The `e2e-electron` check fails on PR #40: one test.

**What happened.** The PR's `checks` workflow (run 48366713825, job `e2e-electron`, on head 50e4281) ran the Electron specs for the first time on this branch. 15 tests passed and 1 failed, on the first attempt and on the Playwright retry: `tests/e2e/electron/launch.spec.ts:114`, "the session policy denies window-open, navigation and permissions". It fails at line 134, `await expect(page.getByTestId("board")).toBeVisible()`, with `Received: undefined` after the 5000 ms timeout. The call log ends with `waiting for getByTestId('board')` / `- waiting for navigation to finish...`. Line 134 comes right after the test runs `location.href = "https://example.com/"` through `page.evaluate` and then calls `page.waitForLoadState("domcontentloaded")`. The window-open assertions before it passed. The harness gate does not run Playwright, so the run could not see this failure.

**Findings to verify, not conclusions.** These are my reading of the log only. I have not reproduced them:
- I think the main process does block the navigation (`applySessionPolicy`'s `will-navigate` guard calls `preventDefault`). Playwright saw the renderer start a navigation and never got a commit or an abort for it, so every later locator waits for "navigation to finish". If that is right, the test is wrong and the hardening is not.
- I have not ruled out the opposite: that the navigation is not actually blocked, or is blocked in a way that leaves the page in a pending state. Check which one it is before changing anything. Look at the `isReload` comparison in `src/main/window/hardening.ts` (`originOf(target)` and `withoutFragment(target) === withoutFragment(contents.getURL())`) for the `https://example.com/` case, and at whether `will-frame-navigate` also firing for the main frame changes anything.

**Possible fixes (leads; the plan decides and says why):**
- Assert the denial from the main process instead of through page locators after the attempted navigation: for example `app.evaluate` reading `BrowserWindow.getAllWindows()[0].webContents.getURL()`, or a check that the URL still matches `ON_ENTRY` without waiting on a page load state.
- Trigger the navigation in a way Playwright does not track as a pending page navigation (for example, a click on an injected `<a href>`, or `page.evaluate` that does not wait), then assert on the main-process side.
- Keep the navigation and permission assertions, but split them into separate tests so a stuck page cannot hide the permission check.
- If the check shows the navigation is NOT blocked, the fix is in `hardening.ts`, not the spec.

The plan must say that only this PR's `e2e-electron` CI job (or a local `npm run build && npm run test:electron` on the owner's Mac) proves the fix, because the harness gate does not run Playwright.

2. Move `originOf` out of `src/main/window/` on this branch.

The architecture review (`devscene/architecture_reviews/main_feat_hardened_window_and_app_protocol/review_0.md`, Should Fix 1) found that `originOf` sits in `src/main/window/origin.ts`, where the IPC branch's `ipc/register.ts` cannot import it. Task 1's own lint ban says `ipc/`, `app/` and `adapters/` never import `window/` except `window/csp.ts`. The IPC branch needs the same `app:` origin check (07 §4.2 step 4: the sender check against the injected `APP_ORIGINS`). That fix was optional and was not taken, and nothing records it. This branch introduced `originOf`, so fix it here. The next branch should not have to move code that is outside its own scope.

Put `originOf` and its test where both `window/` and `ipc/` may import it under the 07 §3.2 rules and this branch's lint bans, and update every import (`hardening.ts`, `main-window.ts`). The review's lead is `src/main/app/origin.ts`, because `app/` imports only `ports/` and `src/shared` and `window/` may import `app/`. Check that against 07 §3.1/§3.2 and `.claude/context/main.md` before choosing. `src/shared` is ruled out: its `lib`/`types` has no `URL`. Do not create any other `app/` content, and do not add an exemption to the lint bans to make the move work.
