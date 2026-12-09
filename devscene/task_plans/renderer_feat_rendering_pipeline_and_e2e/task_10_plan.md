### Task 10 — Playwright XSS-corpus gate on `vite preview` under the CSP header

**Goal:** Gate the rendering pipeline with the 50-string corpus (05 §7 suite 1; 07 §4.1 step 9). Every row is rendered through `SafeMarkdown` and through the log tail on `vite preview`, with the `CSP` header and a `securitypolicyviolation` listener. The spec must show **0 Trusted Types violations, 0 executions or dialogs, 0 off-origin requests, 0 `javascript:` hrefs**. `script-src-attr` and `style-src-attr` reports, and every other non-Trusted-Types violation, are **recorded, not failed**: DOMPurify's own parse fires them on hostile rows while nothing executes (05 §7). Benign controls must actually render under the real policy, which proves the pipeline is not "safe" only because it returns nothing (05 Risk 2).

**Depends on:**

- **Task 2**: `CSP` in `src/main/window/csp.ts`, a module with no imports, so the spec imports it directly.
- **Task 5**: `src/renderer/studio/fixtures/xss-corpus-rows.ts` is import-free and exports `XSS_CORPUS` (50 rows `{ id, family, payload }`, ids `"01"`…`"50"`), `XSS_CONTROLS` (`"control-markdown"`, whose payload contains `**bold**`, an `https://example.invalid/ok` link, an `https://example.invalid/pic.png` image and `` `code` ``; and `"control-ansi"`, which is `\u001b[31mred\u001b[0m plain`) and `xssCorpusBranch(id)`, which returns `` `fixture/xss-${id}` ``.
- **Task 6**: the `xssCorpus` scenario has one run per row and control on `xssCorpusBranch(id)`. Its linked Issue's `body` and its single log line (seq 1) are both the payload.
- **Task 9**: `installPageGuard(page, baseURL)` and `TRUSTED_TYPES_DIRECTIVES` from `tests/e2e/browser/page-guard.ts`, with `collect()` returning `{ violations, pageErrors, dialogs, offOriginRequests }`.

**The header contract with Task 11.** Task 11 is the catch-all task, so it ships after this one. It makes `vite preview` send the response header `Content-Security-Policy` with a value exactly equal to `CSP`, set through `preview.headers` in `vite.config.ts`. This spec asserts that header and does not otherwise depend on Task 11 to be written or type-checked. **Playwright is outside the harness test gate** (`.claude/context/tests.md` `## Done`), so the spec first runs in the PR's CI `e2e` job after every task has landed, and that run is where Task 11's header is exercised. The production build's CSP `<meta>` is also present on the page. It matches the header and is not what the header assertion checks.

**Where this task stops.** This task writes the spec only. It changes no renderer code and no config. It never sets `bypassCSP` and never rewrites responses with `page.route`.

### Targets

- `tests/e2e/browser/xss-corpus.spec.ts` (new).

**Work:**

- [ ] The header test. `const response = await page.goto("/?scenario=xssCorpus&speed=0")`, then assert `response?.headers()["content-security-policy"]` equals the imported `CSP`. A missing or weaker header fails the whole gate, because the corpus must not run against a weaker CSP than the app (05 §5). Import paths are relative and extensionless: `../../../src/main/window/csp`, `../../../src/renderer/studio/fixtures/xss-corpus-rows` and `./page-guard`. `tests/` may import renderer source (`.claude/context/tests.md` `## Dependencies`).
- [ ] One `test` per row of `XSS_CORPUS`, titled `` `corpus ${row.id} (${row.family})` ``:
  - await `installPageGuard` first;
  - `page.goto(`/?scenario=xssCorpus&speed=0#/run/${encodeURIComponent(xssCorpusBranch(row.id))}`)`;
  - wait for `getByTestId("run-detail-issue-body")` and `getByTestId("log-tail-row")` with `waitFor({ state: "attached" })`, never a visibility wait (`toBeVisible()` or the default `waitFor()`). Rows whose payload is only control sequences that `parseAnsi` drops (OSC 52, OSC 0, the DCS payload, APC / PM strings, the unterminated OSC) render one **empty** `log-tail-row`, an inline `<span>` with no children and a zero-size box, so a visibility wait would time out on them. A hostile body can likewise sanitise to an empty element. Then assert `expect(page.getByTestId("log-tail-row")).toHaveCount(1)` (the run's single log line, seq 1), then `page.waitForLoadState("networkidle")`, so late handlers or beacons get their chance;
  - from `collect()`, fail on any `violations` entry whose `effectiveDirective` is in `TRUSTED_TYPES_DIRECTIVES`, on any dialog, on any `pageErrors` entry and on any off-origin request;
  - `page.evaluate` of `window.__xss` (through a local typed cast) must be `undefined`.
- [ ] Per row, the DOM checks, through `page.$$eval` / `locator.evaluateAll`. These read the DOM and write no HTML.
  - **Hrefs.** Every `href` under `run-detail-issue-body` and under `log-tail` matches `/^(https:|#)/`. None, after stripping whitespace and control characters and lower-casing, starts with `javascript:`.
  - **The `safe-markdown` element.** Every descendant tag is in `p br hr h1 h2 h3 h4 h5 h6 strong em del s code pre blockquote ul ol li a table thead tbody tr th td`. Every attribute is in `href title class alt`.
  - **Log rows.** Inside every `log-tail-row` there is no `a` and no element with a `style` attribute, and every class token matches `/^ansi-(bold|dim|italic|underline|(fg|bg)-(bright-)?(black|red|green|yellow|blue|magenta|cyan|white))$/`, the closed palette.
- [ ] One `test` per control, under the same guard and failure rules:
  - `control-markdown`: `safe-markdown` contains a `strong` with text `bold`, an `a[href="https://example.invalid/ok"]`, an `a[href="https://example.invalid/pic.png"]` with text `pic`, a `code` and no `img`;
  - `control-ansi`: `log-tail-row` contains a `span.ansi-fg-red` with text `red`, followed by the text ` plain`.

  These two prove that DOMPurify returned real content under enforced Trusted Types through the `studio-purify` policy.
- [ ] Recording. Every test attaches its full `collect()` result to `testInfo` as JSON, `script-src-attr` / `style-src-attr` and any other non-Trusted-Types violations included. Those are recorded and never fail the test (05 §7). The header comment states the four zero-counts, the recorded-not-failed directives, that the corpus grows to 150+ later, and that this spec runs only in CI.

**Verification:**

- `bash devscene-scripts/typecheck.sh` reports no error in `tests/e2e/browser/xss-corpus.spec.ts` (the `tests` project type-checks it and lint runs over it).
- No unit runs this spec, because Playwright is outside the harness test gate. Its pass is the PR's CI `e2e` job, which runs it against the fully landed branch, Task 11's header included. The Done summary reports it that way.
- `git grep -n "bypassCSP\|page.route" -- tests/e2e` matches nothing.

**Deviations from plan:**

- Evidence downgrade, whole-tree typecheck failed outside this unit's change. Command run as written: `bash devscene-scripts/typecheck.sh`. Verdict line: `FAIL: typecheck (exit 1)`. `tsc -b` passed (eslint ran after it), and `prettier --check .` reported "All matched files use Prettier code style!". The one failing check is ESLint `@typescript-eslint/no-base-to-string` at `src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts` 82:23 (`'renderMarkdown(payload)' may use Object's default stringification format`). That file belongs to the `renderer` layer (Task 5), and this unit neither created nor edited it. ESLint reported no problem in `tests/e2e/browser/xss-corpus.spec.ts`. The Run gates phase's whole-tree `<typecheck_cmd>` run verifies it.
- The Playwright spec was not run. Playwright is outside the harness test gate, so its pass is the PR's CI `e2e` job (deferred to CI, as **Verification** states).
- Controls are titled `control-markdown renders through SafeMarkdown` / `control-ansi renders through the log tail` and look up their ids in `XSS_CONTROLS` (a missing id throws). The header test also installs the guard and attaches its `collect()` record, so every test records. `testInfo` is taken via `test.info()`.
