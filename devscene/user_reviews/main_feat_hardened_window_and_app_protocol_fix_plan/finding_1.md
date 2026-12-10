### 1. The Electron launch spec waits on page locators after a navigation main has cancelled

**File:** `tests/e2e/electron/launch.spec.ts` (test "the session policy denies window-open, navigation and permissions") — "await page.waitForLoadState(\"domcontentloaded\");"

**Problem.** PR #40's `checks` workflow (job `e2e-electron`, head `50e4281`) fails this one test on the first attempt and on the retry. The failure is at `await expect(page.getByTestId("board")).toBeVisible()` — the line right after `page.evaluate(() => { location.href = "https://example.com/"; })` and `page.waitForLoadState("domcontentloaded")` — with `Received: undefined` after 5000 ms, and the call log ends with `waiting for getByTestId('board')` / `- waiting for navigation to finish...`. The window-open assertions before it pass.

**Verification: the navigation is blocked, and the test is what is wrong.** Read in the current tree:

- `src/main/main.ts` builds `APP_ORIGINS` as `Object.freeze([APP_ORIGIN])` — `app://studio` alone — and passes it to `applySessionPolicy`.
- `src/main/window/hardening.ts` (`applySessionPolicy`, the `guard` closure) — "const isReload =". For the target `https://example.com/`, `originOf(target)` is `"https://example.com"`, which is not in `appOrigins`. The `&&` therefore short-circuits, `isReload` is `false` whatever `contents.getURL()` returns, and the guard calls `details.preventDefault()` and `onDenied`. There is no path on which this target is let through.
- `will-frame-navigate` also fires for the main frame, and the same guard is attached to it. It reaches the same `preventDefault()` for the same reason. A second cancel of the same navigation changes nothing. It only means `onDenied` logs the denial twice (`will-navigate`, then `will-frame-navigate`). That is harmless and not in scope here.
- `src/main/window/__tests__/hardening.test.ts` already pins this decision without Electron: `prevents will-navigate to https://example.com/` and the same case for `will-frame-navigate` and `will-redirect`.

So main cancels the navigation before it commits. A navigation that was **not** blocked would commit a new document, either `https://example.com/` or a Chromium error page. Playwright would then see the commit: `waitForLoadState` would resolve against the new document, and the locator would fail with "element not found", not with "waiting for navigation to finish". The log instead shows a renderer-requested navigation that Playwright recorded as pending and never saw commit or abort. Every page-side wait after it (`waitForLoadState`, `getByTestId(...)`) then waits on that phantom navigation. Neither branch of the user's lead 2 matches: the navigation is not let through, and Electron's page is not left pending — only Playwright's view of the page is. The hardening is correct, and `hardening.ts` is not changed.

**Fix — in the spec only.** Two parts. First, split the test so a stuck page view cannot hide the permission check. Second, assert the navigation denial entirely from the main process, and never touch `page` after the navigation attempt.

1. Rename the existing test to `"the session policy denies window-open and permissions"`. Keep its window-open assertions (`window.open(...) === null`, `app.windows()` has length 1) and move the `Notification.requestPermission()` → `"denied"` assertion up to directly after them. Delete from this test the `navigations` array, its `page.on("framenavigated", …)` listener, the `location.href` `page.evaluate`, the `page.waitForLoadState("domcontentloaded")` and its comment, and the three assertions that followed it. With this, this test does no navigation.

2. Add a new test, `"the session policy denies a navigation away from the app"`. After `launchStudio()`, it waits for the board once, **before** the attempt: `await expect(page.getByTestId("board")).toBeVisible();`. After that it does everything in one `app.evaluate` in the main process, and uses no `page` call after it:

   ```ts
   test("the session policy denies a navigation away from the app", async () => {
     studio = await launchStudio();
     const { app, page } = studio;
     await expect(page.getByTestId("board")).toBeVisible();

     // Main decides the navigation, so the result is read in main. Playwright records the
     // renderer's request as a pending navigation that main's cancel never resolves, so no
     // page call may follow the attempt.
     const result = await app.evaluate(async ({ BrowserWindow }, target) => {
       const contents = BrowserWindow.getAllWindows()[0]!.webContents;
       // Registered after applySessionPolicy's guard (attached at web-contents-created), so
       // by the time this listener runs the guard has already decided.
       const decided = new Promise<{ url: string; prevented: boolean }>((resolve) => {
         contents.once("will-navigate", (details) =>
           resolve({ url: details.url, prevented: details.defaultPrevented }),
         );
       });
       await contents.executeJavaScript(`location.href = ${JSON.stringify(target)}; true`);
       const navigation = await decided;
       return {
         ...navigation,
         urlAfter: contents.getURL(),
         boardPresent: (await contents.executeJavaScript(
           `document.querySelector('[data-testid="board"]') !== null`,
         )) as boolean,
       };
     }, "https://example.com/");

     expect(result.url).toBe("https://example.com/");
     expect(result.prevented).toBe(true);
     expect(result.urlAfter).toMatch(ON_ENTRY);
     expect(result.boardPresent).toBe(true);
   });
   ```

   `details.defaultPrevented` is typed in this repo's Electron 45.6.2 (`node_modules/electron/electron.d.ts`: `type Event<Params> = { preventDefault: () => void; readonly defaultPrevented: boolean } & Params`). It is the positive proof that the policy cancelled the navigation. `urlAfter` and `boardPresent` confirm that the renderer is still on the app's page, read through `webContents` rather than Playwright's frame tracking. Keep the existing `ON_ENTRY` constant. If the `!` non-null assertion trips the project's lint, replace it with an explicit `if (!win) throw new Error("no window")`. Do not add a lint exemption.

3. Header comment (lines 1–2) still describes the file correctly; leave it.

**Why this option, out of the user's leads.** It combines lead 1 (assert from main), lead 2 (trigger outside Playwright's own `page.evaluate` — `webContents.executeJavaScript`, from main) and lead 3 (split, so the permission check cannot be masked). Lead 4 (change `hardening.ts`) does not apply, because the verification above shows the navigation is blocked. A test that only re-read `getURL()` after a navigation that was not blocked would pass too early, before any commit. The `defaultPrevented` flag closes that gap.

**What proves this fix.** The harness gate does not run Playwright (`.claude/context/conventions.md` "Playwright is outside the harness test gate"; `.claude/context/tests.md` `## Done`). The unit's own typecheck covers the spec's types (`tests/tsconfig.json` is in `tsc -b`), but only two things prove the behaviour: this PR's `e2e-electron` CI job (`.github/workflows/checks.yml`), or the owner running `npm run build && npm run test:electron` locally on their Mac. The unit records that the spec is unproven until one of those runs. It does not claim a pass.

**Deviations from plan:**
- Evidence downgrade: the behaviour of the split spec (`tests/e2e/electron/launch.spec.ts`, tests "the session policy denies window-open and permissions" and "the session policy denies a navigation away from the app") was not executed in this unit. Playwright is outside the harness test gate and the layer's single-file command (`bash devscene-scripts/test.sh <file>`) runs Vitest only. The fix rests on `bash devscene-scripts/typecheck.sh` (`tsc -b`, `eslint . --max-warnings 0`, `prettier --check .`) printing `PASS: typecheck`. It stays unproven until the PR's `e2e-electron` CI job or a local `npm run build && npm run test:electron` runs it.
