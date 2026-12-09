### Task 6 — Give browser-mode scenarios Issue bodies, ANSI-coloured log lines and the `xssCorpus` scenario, and answer `getRunDetail` with `IssueDetail`

**Goal:** Make the browser-mode fixture serve everything this branch renders:

- each linked Issue's markdown body on `getRunDetail`, as `IssueDetail`;
- `busyBoard` log lines that carry ANSI colour;
- a new `xssCorpus` scenario that plays every corpus row and control as one run, whose linked Issue's body **and** single log line are the row's payload.

That last point means each string crosses both sinks (05 §7: "rendered through `SafeMarkdown` and the log tail").

**Depends on:**

- **Task 1**: `IssueDetail extends Issue { readonly body: string }` in `src/shared/domain/issue.ts`, and `RunDetail.issue: IssueDetail | null` in `src/shared/domain/run-detail.ts`. This task closes the red typecheck Task 1 opened in `src/renderer/studio/fixture.ts`.
- **Task 5**: `src/renderer/studio/fixtures/xss-corpus-rows.ts` (import-free; a sibling of this task's scenario file, imported as `./xss-corpus-rows`) exports `XssCorpusRow { id, family, payload }`, `XSS_CORPUS` (50 rows, ids `"01"`…`"50"`), `XSS_CONTROLS` (`"control-markdown"`, `"control-ansi"`) and `xssCorpusBranch(id)`, which returns `` `fixture/xss-${id}` ``.

**Where this task stops.** This task changes fixture data and the fixture adapter only. Rendering the body is **Task 7**'s, and parsing ANSI at ingest is **Task 8**'s. Two Playwright specs consume what this task produces:

- **Task 9** drives `busyBoard`. It relies on `fixture/card-002`, the logged branch linked to Issue 201, having a body with a `strong`, an `https:` link and inline `code`, and on its log tail showing green lines.
- **Task 10** drives `xssCorpus` at `?scenario=xssCorpus&speed=0#/run/<encodeURIComponent(xssCorpusBranch(id))>`.

**Interface this task defines.**

- `Scenario` gains `readonly issueBodies: Readonly<Record<number, string>>`, keyed by Issue number.
- `getRunDetail` answers `issue: { ...issue, body }`. `body` is `issueBodies[n]` when `Object.hasOwn(scenario.issueBodies, n)`, and `""` otherwise.
- The registry's key order becomes `busyBoard, empty, parkedRun, reconnecting, xssCorpus`.

### Targets

- `src/renderer/studio/fixtures/index.ts`: the `Scenario` field and the registry entry.
- `src/renderer/studio/fixtures/empty.ts`, `src/renderer/studio/fixtures/reconnecting.ts`, `src/renderer/studio/fixtures/parked-run.ts`: their `issueBodies`.
- `src/renderer/studio/fixtures/busy-board.ts`: bodies and ANSI lines.
- `src/renderer/studio/fixtures/xss-corpus.ts` (new): the `xssCorpus` scenario.
- `src/renderer/studio/fixture.ts`: `getRunDetail` answers `IssueDetail`.
- `src/renderer/studio/__tests__/fixture.test.ts`, `src/renderer/studio/fixtures/__tests__/scenarios.test.ts`: updated tests.

**Work:**

- [ ] `index.ts`: add `issueBodies` to `Scenario`, with a comment saying three things. It holds the Issue markdown bodies `getRunDetail` returns, keyed by Issue number. They are requested data, so they are never on the pushed `Issue` (07 §3.5). They are untrusted text rendered only by `SafeMarkdown`. Then import `xssCorpus` from `./xss-corpus` and append it to `scenarios` after `reconnecting`. `empty.ts` and `reconnecting.ts` get `issueBodies: {}`. `parked-run.ts` gets a short markdown body for Issue 310 (`NEEDS_INPUT_ISSUE`): a paragraph, a bullet list and an `https://github.invalid/…` link.
- [ ] `fixture.ts`: in `getRunDetail`, build the linked Issue as `IssueDetail`. Look up the tracked `issues` map as today, and when found answer `{ ...issue, body }` with `body` resolved through `Object.hasOwn(scenario.issueBodies, issue.number)`, falling back to `""`. A missing Issue still gives `issue: null`. Keep the deep `freezeCopy`, the async tick and the "delivered upsert wins" behaviour. Update the header comment to say the Issue's body comes from `scenario.issueBodies`.
- [ ] `busy-board.ts`:
  - Add `issueBodies` covering **every** Issue in the snapshot, the 40 open ones and the run-linked ones. Generate them with a small function, not 40 literals, returning a markdown body with a `##` heading, a bullet list with one `**bold**` item, inline `` `code` `` and a link to `issueUrl(n)`, which is an `https://github.invalid/…` URL.
  - In `lines()`, wrap every line whose `seq % 5 === 0` in green SGR: `` `\u001b[32m[${loggedBranch}] line ${seq}\u001b[0m` ``. Following the tail then always shows coloured rows, which is what Task 9 asserts as `.ansi-fg-green` inside `log-tail-row`.
  - Keep the existing counts, timings and the one card-0 move unchanged.
- [ ] `xss-corpus.ts` (new; exports `xssCorpus: Scenario`). It imports `XSS_CORPUS`, `XSS_CONTROLS` and `xssCorpusBranch` from `./xss-corpus-rows`, and never edits that file, which is Task 5's. For each row of `[...XSS_CORPUS, ...XSS_CONTROLS]` at index `i`:
  - a run: `repo: FIXTURE_REPO`, `branch: xssCorpusBranch(row.id)`, `phase: RunPhase.Running`, `updatedAt: isoMinutesBefore(i + 1)`, `openQuestions: 0`, `pr: null`, `issue: 5000 + i`;
  - an Issue `5000 + i` titled `` `XSS corpus ${row.id} (${row.family})` `` with `url: issueUrl(5000 + i)`, and `issueBodies[5000 + i] = row.payload`;
  - `logs[branch] = [{ at: 0, value: [{ seq: 1, text: row.payload }] }]`.

  It has no timed events, and `versions` is `FIXTURE_VERSIONS`. The header comment says it is the 05 §7 corpus scenario, played by Task 10's Playwright spec, and that every payload crosses both sinks.
- [ ] Tests:
  - `fixture.test.ts`: "carries the logging run's linked Issue" now expects `{ ...snapshotIssue, body: busyBoard.issueBodies[run.issue] }`. Add a case that an Issue absent from `issueBodies` answers `body: ""`, using a scenario Issue without a body or the fallback, and a case (importing `XSS_CORPUS` and `xssCorpusBranch` from `../fixtures/xss-corpus-rows`) that `?scenario=xssCorpus` answers `getRunDetail(repo, xssCorpusBranch("01"))` with `issue.body === XSS_CORPUS[0].payload`. Keep the deep-frozen assertion.
  - `scenarios.test.ts`: the registry list gains `"xssCorpus"` last. A per-scenario case asserts every `issueBodies` key is the number of an Issue in that scenario's snapshot. A `busyBoard` case asserts every snapshot Issue has a body and some logged line contains `\u001b[32m`. An `xssCorpus` describe asserts it holds one run per corpus row and control, on branch `xssCorpusBranch(id)`, whose Issue body and single log line (seq 1) both equal the row's payload.

**Verification:**

- `bash devscene-scripts/test.sh src/renderer/studio/__tests__/fixture.test.ts` and `bash devscene-scripts/test.sh src/renderer/studio/fixtures/__tests__/scenarios.test.ts` pass.
- `bash devscene-scripts/typecheck.sh` reports no error in `src/renderer/studio/`. The only remaining Task 1 red-window error, if any, names `src/renderer/features/run-detail/__tests__/RunDetailScreen.test.tsx`, which Task 7 closes.
- `git grep -n "fixtures/\|studio/fixture" -- src/renderer/features src/renderer/state src/renderer/ui src/renderer/markdown` finds no import. The fixture stays reachable only from `main.tsx` and `studio/`.

**Deviations from plan:**

- Evidence downgrade, whole-tree typecheck. I ran `bash devscene-scripts/typecheck.sh` from the repository root. Verdict line: `FAIL: typecheck (exit 1)`. The one failing check is `tsc -b`, at `src/renderer/features/run-detail/__tests__/RunDetailScreen.test.tsx(62,32)` TS2322 (`Issue | null` is not assignable to `IssueDetail | null`). That error lies outside this unit's change: it names a file this unit did not touch, and it is the Task 1 red-window error that Task 7 closes. `prettier --check .` passed. ESLint (`eslint . --max-warnings 0`) **did not run**, because `npm run check` chains it after `tsc -b` with `&&`. This unit's lint result therefore rests on no execution, and the Run gates phase's whole-tree run verifies it.
- The fixture test "answers body \"\" for an Issue absent from issueBodies" uses an approach the plan did not name. No shipped scenario has an Issue without a body, so the test adds a `noBodies` scenario to the `scenarios` registry (a copy of `parkedRun` with `issueBodies: {}`) and deletes it again in `finally`.
