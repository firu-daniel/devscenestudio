### Task 1 — Record column, role and permission ownership in 07: §2 row 26, three §6 harness asks, one §7 deferral

**Goal:** Add to the architecture decision record `research/architecture-research/07-recommendation.md` ("07") the owner's 2026-12-04 decision on who owns board columns, roles and permissions (a new §2 "Resolved disagreements" row 26), the three harness asks that decision creates (§6), and the role-dependent board layout as a deferred mechanism with its trigger and the shape the board is built with now (§7).

**Where this task stops.** This task edits 07 only. The dated note in `research/product-startup-research/05-harness-integration.md` that points back at row 26 is **Task 2's**; this task does not open or edit that file. No other file changes — no code (`columnOf` stays as it is), nothing under `research/*/reviews/`, no other row, heading, TL;DR, date line or `## Sources` entry of 07.

### Targets

- `research/architecture-research/07-recommendation.md` — three tables gain rows: `## 2. Resolved disagreements`, `## 6. Harness asks`, `## 7. Deferred mechanisms and their triggers`.

**Formatting rule for every row below** (`research/` is in `.prettierignore`, "hand-formatted wide tables"): each row is **one physical line**, appended as the **last row** of its table (immediately before the blank line that ends the table), in the table's existing column count, no cell padding, and no literal `|` inside a cell. Copy the row text as given; wording inside a cell may be tightened only if every fact stays. Inside 07, "05" alone means `research/architecture-research/05-security-architecture.md`, so product 05 is always cited by its relative path `../product-startup-research/05-harness-integration.md`, the way 07 already cites `../product-startup-research/10-recommendation.md`.

**Work:**

- [ ] **§2 row 26** (table columns: `# | Issue | Positions (file) | Decision | Reason`; the table ends at row 25 "**In-app dialogs vs native dialogs**" — re-read it and confirm 25 is the last number before writing 26). Append:

  ```
  | 26 | **Who owns board columns, roles and permissions** (owner decision, 2026-12-04; Issue #28) | `../product-startup-research/05-harness-integration.md` § "Status → board column": the status-to-column mapping is "normative, owned by the harness, not the app", and "the contract documents that mapping so the app never has to know harness semantics". The owner, 2026-12-04: columns are a presentation concern and belong to Studio; permissions belong to GitHub and the harness; there is no approval flow | **GitHub** owns identity and roles (repository roles, teams), and enforces pushes and merges. **The DevScene harness** maps its few actions (start a run, steer it, answer it) onto GitHub logins through its actor list, enforces that on remote runs, and owns the status enum and what each status means (the `--json` contract); it has no knowledge of columns, role names or approvals. **Studio** owns board columns, card placement, display names for roles, the layout per role and team views; it reads, and when it acts it acts as the signed-in user through the harness or `gh`. **Studio never decides who may do what.** **There is no approval flow**, in the harness or in Studio: a listed person moving an Issue to In progress (adding the trigger label) starts the run, and the only human approval is the merge. The status table in `../product-startup-research/05-harness-integration.md` stays as the harness's status vocabulary plus Studio's current default placement (dated note there). Role-dependent layout is deferred (§7); the asks this creates are in §6 | Columns may come to depend on the user's role (a lead's view against a developer's), so neither the column list nor its names will stay fixed: that is presentation, and belongs to Studio. The code already agrees: `columnOf` lives in Studio's `src/shared/domain/run.ts`. Permissions cannot live in Studio: runs start from GitHub labels, `repository_dispatch`, the Run workflow form, watcher drops and local inboxes, and none of these passes through Studio, so a permission held only in Studio would be advisory UI. Approving the start of work is dropped, not deferred: teams don't approve starting a task, starting a run only spends the credential, which the harness's actor list already gates, and people outside that list (outside contributors) have no write access anyway |
  ```

- [ ] **§6 row — source Issue number** (table columns: `Ask | For | Status`; append after the last row, "Chromium under the gate sandbox (bubblewrap/Seatbelt)"):

  ```
  | A run's source Issue number, or `null` for a run started from a free-text prompt, on `runs list` / `runs show` / `runs watch --json` | Placing an open Issue that has a run as that run's card rather than as a second To Do card (03 §6 "Open issues (To Do)"; §2 row 26) | **Planned** in DevScene's `cli feat_runs_json_contract` issue, which now carries F-1 together with these fields |
  ```

- [ ] **§6 row — who acted on a run** (append directly after the previous row):

  ```
  | `startedBy` and `pausedBy` on `runs list` / `runs show` / `runs watch --json` | Showing who acted on a run (§2 row 26) | **Planned** in the same `cli feat_runs_json_contract` issue |
  ```

- [ ] **§6 row — actor-list membership** (append directly after the previous row):

  ```
  | Whether the signed-in user is on the repository's actor list (`DEVSCENE_RUN_ACTORS`), reported by the harness so Studio need not read Actions variables | Greying out start and control actions the harness would refuse. Greying out is a courtesy; the harness's refusal stays the authority (§2 row 26) | **Planned** in the same `cli feat_runs_json_contract` issue |
  ```

- [ ] **§7 row — role-dependent board layout** (table columns: `Mechanism | Add when | From`; append after the last row, "`Settings` port and `adapters/fs/settings.ts`"):

  ```
  | Role-dependent board layout: Studio maps the user's GitHub role (`role_name` from `gh api repos/{o}/{r}/collaborators/{login}/permission`, and team where there is an organisation) to a display role and a column layout, and placement moves from a constant to that layout. Needs open-string column ids. The board is built now (Issue #29) with an ordered column list (`{ id, title }[]`) plus one placement function, both constants in `src/shared/domain`, so the screens don't change when the layout starts to depend on the role | Role-dependent views are wanted | Issue #28; §2 row 26 |
  ```

**Verification:**

- Each new row has exactly as many cells as its table's header line: count the unescaped `|` separators on the header and on each new row and find them equal (header + 1 = 6 separators for §2, 4 for §6 and §7). No new row spans more than one line.
- The §2 row number is one more than the row above it, and the §6 / §7 rows sit inside their tables (no blank line between them and the row above).
- `grep -n 'row 26' research/architecture-research/07-recommendation.md` hits the new §6 and §7 rows and nothing that existed before this task; `grep -n '05-harness-integration.md' research/architecture-research/07-recommendation.md` hits row 26 (the pointer to product 05, which Task 2 answers with a pointer back).
- Row 26's Decision cell carries all four points of the decision (GitHub, harness, Studio, no approval flow) and nothing in any new row describes an approval column, an approval flow, Issue creation from the board, or a permission Studio holds.
- `git status --porcelain` lists `research/architecture-research/07-recommendation.md` and no other path outside the run-artifact tree `devscene/`.
