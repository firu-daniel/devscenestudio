### Task 9 — Playwright `browser` spec driving every screen, a timed card move and the perf hooks

**Goal:** Drive every browser-mode screen with Playwright on `vite preview`, under the production CSP and enforced Trusted Types (07 §4.1 step 8, "Playwright drives every screen"; step 10, perf hooks read through `page.evaluate`). The screens are the board, the run detail (with its Issue body), the log tail, the detail error state and the startup error. The spec also proves that a timed fixture update moves a card, and it fails any screen that throws or trips Trusted Types. This task also creates the page guard that Task 10's corpus spec reuses.

**Depends on:**

- **Task 6**: `busyBoard` holds 300 cards, and its one timed upsert moves `fixture/card-001` from `queued` (To Do) to `running` (In Progress). Its logged branch `fixture/card-002` links Issue 201, whose body has a `**bold**` item, inline `code` and an `https://github.invalid/…` link, and every fifth log line is wrapped in green SGR. `empty` holds nothing, and an unknown `?scenario=` throws `Unknown scenario "<name>"`.
- **Task 7**: the detail screen is a lazy chunk. A linked Issue renders `run-detail-issue-body` containing `safe-markdown`.
- **Task 8**: log rows render ANSI spans as `<span class="ansi-…">` inside `log-tail-row`.

Existing test ids and hooks are relied on unchanged: `board`, `board-column-todo|inProgress|done`, `board-card` with `data-card-id="run:<branch>"`, `run-card-link`, `run-card-phase`, `connection-status`, `versions`, `run-detail`, `run-detail-branch`, `run-detail-issue`, `run-detail-error`, `log-tail`, `log-tail-row`, `log-tail-follow`, `startup-error`, the `board-populated` performance mark and `window.__perf.logTailFrames` (`src/renderer/state/perf.ts`).

**Where this task stops.** This task writes Playwright code under `tests/e2e/browser/` only. It changes no renderer code and no config. **Playwright is outside the harness test gate** (`.claude/context/tests.md` `## Done`), so nothing here is run by the unit loop. The PR's CI `e2e` job (`npm run test:e2e`, `playwright.config.ts` project `browser`, which builds browser mode and serves it with `vite preview`) is where this spec first runs, after every task on the branch has landed. Specs load scenarios with `?speed=0` (`.claude/context/tests.md` `## What a suite may reach`). The card move is therefore proven by its end state: the snapshot places `fixture/card-001` in To Do as `queued`, so finding it in In Progress as `running` shows the timed upsert was applied.

**Interface this task defines** (restated by Task 10). `tests/e2e/browser/page-guard.ts` exports `installPageGuard(page: Page, baseURL: string): Promise<PageGuard>`. It must be awaited **before** the first `page.goto`. `PageGuard.collect()` returns `{ violations, pageErrors, dialogs, offOriginRequests }`:

- `violations` holds `{ effectiveDirective, blockedURI, sample }` entries pushed by a `securitypolicyviolation` listener that a `page.addInitScript` installs on `document`;
- `pageErrors` holds the messages from `page.on("pageerror")`;
- `dialogs` holds `page.on("dialog")` messages, and each dialog is dismissed;
- `offOriginRequests` holds every `page.on("request")` URL whose origin is not `baseURL`'s and that is not a `data:` URL.

It also exports `TRUSTED_TYPES_DIRECTIVES = ["require-trusted-types-for", "trusted-types"]`.

### Targets

- `tests/e2e/browser/page-guard.ts` (new): the shared guard. It is not a `*.spec.ts`, so `playwright.config.ts`'s `testMatch` does not collect it.
- `tests/e2e/browser/screens.spec.ts` (new): the screens spec.

**Work:**

- [ ] `page-guard.ts`: implement `installPageGuard` and `TRUSTED_TYPES_DIRECTIVES` exactly as the interface above states. Keep the following points:
  - The init script only adds a listener and an array. It touches no HTML sink, so it does not itself trip Trusted Types.
  - Never set `bypassCSP`, and never use `page.route` to alter responses, because the CSP under test must be the one `vite preview` serves.
  - Type every `page.evaluate` result explicitly with a local cast rather than `any`. Lint runs `recommendedTypeChecked` over `tests/`.
  - The header comment cites 05 §7 and 07 §4.1 steps 8–10.
- [ ] `screens.spec.ts`, the board. `/?scenario=busyBoard&speed=0` shows:
  - `board` and the three `board-column-*` sections;
  - `board-card` with the 300 cards `busyBoard` defines (07 §4.1 step 6);
  - `connection-status`, and a `versions` footer containing `fixture`.

  `[data-card-id="run:fixture/card-001"]` ends inside `board-column-inProgress`, with `run-card-phase` reading `running`, and is not inside `board-column-todo` (the timed move). `page.evaluate(() => performance.getEntriesByName("board-populated", "mark").length)` is 1.
- [ ] `screens.spec.ts`, the run detail and the log tail. From the board, click the `run-card-link` whose text is `fixture/card-002`:
  - the URL hash becomes `#/run/fixture%2Fcard-002`, and `run-detail-branch` reads that branch;
  - `run-detail-issue` contains `#201`;
  - `run-detail-issue-body` contains a `safe-markdown` holding a `strong`, a `code` and an `a` whose `href` starts with `https:`;
  - `log-tail-row` is visible and `log-tail-follow` has `aria-pressed="true"`;
  - at least one `log-tail-row .ansi-fg-green` exists;
  - `page.evaluate` of `window.__perf?.logTailFrames` is above 0;
  - clicking `log-tail-follow` sets `aria-pressed="false"`;
  - "Back to board" returns to `board`.
- [ ] `screens.spec.ts`, the remaining screens:
  - `/?scenario=busyBoard&speed=0#/run/fixture%2Fno-such-run` shows `run-detail-error`;
  - `/?scenario=empty` shows `board` with no `board-card`;
  - `/?scenario=nope` shows `startup-error` containing `Unknown scenario "nope"`.
- [ ] `screens.spec.ts`, the guard on every test. A `beforeEach` installs the guard. An `afterEach` reads `collect()`, attaches it to `testInfo` as JSON (the record), and fails the test on any `pageErrors` entry, any `violations` entry whose `effectiveDirective` is in `TRUSTED_TYPES_DIRECTIVES`, any dialog and any off-origin request. This is how a Trusted Types incompatibility in React, React Router, Vite's chunk preloading or a future Headless UI widget surfaces (07 §2 row 23).

**Verification:**

- `bash devscene-scripts/typecheck.sh` reports no error in `tests/e2e/browser/` (the `tests` project type-checks the specs, and lint runs over them).
- No unit runs this spec, because Playwright is outside the harness test gate. Its pass is the PR's CI `e2e` job ("Playwright, browser mode"), which runs it against the fully landed branch. The run's Done summary reports it that way, never as a gate result.
- `git grep -n "bypassCSP\|page.route" -- tests/e2e` matches nothing.
  - **Deviations from plan:** Evidence downgrade on the type-check bullet. `bash devscene-scripts/typecheck.sh` ran whole-tree and printed `FAIL: typecheck (exit 1)`. `tsc -b` passed, `prettier --check .` passed, and ESLint reported exactly one error: `@typescript-eslint/no-base-to-string` at `src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts` (`'renderMarkdown(payload)' may use Object's default stringification format`). That file belongs to the `renderer` layer (Task 5's corpus test). This unit neither created nor edited it, and the error names no symbol this unit defined, so it lies outside this change. ESLint reported nothing in `tests/e2e/browser/`. The Run gates phase's whole-tree `<typecheck_cmd>` run verifies the fix. The grep bullet was run as `git grep --untracked …` because the two new files are untracked, and a plain `git grep` skips untracked files. It matched nothing, but only after the page-guard header comment was reworded so it no longer names the two banned identifiers literally.
