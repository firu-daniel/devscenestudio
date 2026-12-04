# Story: Research — board columns are Studio's, roles are GitHub's, enforcement is the harness's

## Context

This branch is a **research-record change only, with no code** (Issue #28, owner decisions of 2026-12-04). It records in the architecture decision record, `research/architecture-research/07-recommendation.md` ("07"), who owns board columns, roles and permissions, and annotates the one research record that said otherwise, `research/product-startup-research/05-harness-integration.md` ("product 05" below, to keep it apart from `research/architecture-research/05-security-architecture.md`). It ships before the board issue (#29) so that #29's plan reads the updated 07.

The decision, stated in full in the task prompt's `## Goal` and carried verbatim into 07 by Task 1: **GitHub** owns identity and roles (repository roles, teams) and enforces pushes and merges; **the DevScene harness** maps its few actions (start a run, steer it, answer it) onto GitHub logins through its actor list, enforces that on remote runs, and owns the status enum and what each status means (the `--json` contract), with no knowledge of columns, role names or approvals; **Studio** owns board columns, card placement, display names for roles, the layout per role and team views, reads, acts only as the signed-in user through the harness or `gh`, and **never decides who may do what**; **there is no approval flow** in the harness or in Studio — the only human approval is the merge.

The work is two `general`-layer tasks (`research/` sits under the catch-all `"."` row; `.claude/context/conventions.md` `## Stack and vocabulary` says "`research/` holds research records, never code"). Task 1 adds to 07 a new §2 row (row 26), three §6 "Harness asks" rows and one §7 "Deferred mechanisms" row. Task 2 adds a dated note under product 05's "**Status → board column (normative, owned by the harness, not the app):**" line pointing at 07 §2 row 26, and leaves product 05's table and every other line untouched — it is a research record. Task 2 depends on Task 1 because its pointer names the row number Task 1 creates; Task 1's row already points back at product 05's heading, which exists today, so the two files point at each other once both land (the prompt's "Each points at the other").

Rules that bind both tasks, stated once:

- **Only the two target files change.** No file outside `research/` changes (prompt `## Done when`), no file under `research/*/reviews/` is edited (prompt `## Out of scope`), and no code changes — not `columnOf` in `src/shared/domain/run.ts`, whose header comment cites product 05's heading and stays correct, since the table it copies stays as Studio's current default placement.
- **Tables stay hand-formatted.** `research/` is in `.prettierignore` ("Research and doc prose: hand-formatted wide tables"), so a new row is one physical line in the table's existing column count, cells separated by ` | `, no cell padding, and no literal `|` inside a cell. Do not run Prettier over these files.
- **No approval column, approval flow, role-dependent layout or Issue creation is planned or described as planned** (prompt `## Out of scope`): approvals are *dropped*, role-dependent layout is only *deferred* with its trigger.
- **Commits** on this `research_` branch use the `chore` prefix for a story task's commit (`.claude/context/conventions.md` `## Commit-message policy`, "a task on a `docs_` or `research_` branch commits as `chore`").

No test, typecheck or format run is asked of either task: neither touches a file any gate reads (`tsc -b`, ESLint and Vitest cover `src/`, `tests/` and root config; Prettier ignores `research/`). Each task's verification is a read-back of its own file plus `git status --porcelain`.

**Top risks:** the likeliest failure is a malformed hand-written table row — a wrong cell count, a stray `|` or a line break — which renders the whole 07 table wrong on GitHub; Task 1 guards it by checking each new row's cell count against its table's header and keeping every new row on one line. The second is the two files not pointing at each other, or pointing at the wrong row (07 has 25 §2 rows today, so the new one is row 26, and "05" alone in 07 is ambiguous with the architecture folder's own 05); Task 1 cites product 05 by its full relative path and Task 2 names "§2 row 26" and re-reads 07 to confirm that number before writing. The third is an edit that strays outside the two target files or rewrites product 05's table; both tasks verify with `git status --porcelain` and Task 2 verifies that the table rows below its note are byte-identical.

## Phase 2 Readiness — Ordered Fix List

**This section is the single source of truth for the implementation loop.** The orchestrator walks the `[ ]` entries below top-to-bottom. **Only the committing role flips a marker to `[x]`** — the `committer` agent in every flow that dispatches one, the orchestrator itself in the supervised flow, which dispatches none: no implementer changes a marker here, and no implementer edits any other line of this section, in an index a run is iterating. `[ ]` markers anywhere else (sub-step bullets inside the per-task files) are informational progress markers only — they are never the iteration source and the committer never touches them.

Each entry resolves 1:1 to `devscene/task_plans/research_board_columns_are_studio_s_roles_are_github_s_enfor/task_<K>_plan.md`. Ordered bottom-up by ship sequence, with the catch-all layer last (both tasks are catch-all; Task 2 follows Task 1 because it points at the row Task 1 creates).

1. [x] **Task 1** — Record column, role and permission ownership in 07: §2 row 26, three §6 harness asks, one §7 deferral _(layer: general)_ _(points: 15)_
2. [ ] **Task 2** — Add a dated note under product 05's "Status → board column" line pointing at 07 §2 row 26 _(layer: general)_ _(points: 5)_

## Scope register

**Scope predicate**, quoted verbatim from the task prompt (`## Done when`, second bullet): *"No other research file contradicts the decision. A search for "owned by the harness", "board column" and "approval" under `research/` (excluding `reviews/`) turns up no unannotated claim of harness ownership of columns, and no claim that Studio owns permissions or approvals."*

**Derivation entry A — research files matching the prompt's search terms (command).** Re-run verbatim from the repository root: `git grep -niE 'owned by the harness|board column|approv' -- 'research/**' ':!research/*/reviews/**'`. Case-insensitive, and `approv` widens "approval" to "approve", "approved" and "approver". Each output line is one candidate site.

**Derivation entry B — sections the task prompt names (procedure).** **Artifact:** `devscene/task_prompts/research_board_columns_are_studio_s_roles_are_github_s_enfor_task_prompt.md`. **Traversal:** the numbered items 1–4 of its `## Scope` section in order, then its closing `Sources:` line left to right. **Decision rule:** every file-plus-section the item or the source names (for example "`07-recommendation.md` §2", "`05-harness-integration.md` § "Status → board column"") is one site; a section named twice is one row.

**Standing-artifact rows.** No standing matrix under `devscene/` covers `research/` files (`phases.docs` is `false`, so `devscene/docs_catalog/` holds only its `README.md`), so no row-class derivation entry is owed. The lessons ledger `devscene/lessons.md` holds three rules (enumeration files, `.github/workflows/` park points, and the worked example), none naming `research/`.

**Closure invariant:** every site entry A or entry B reaches appears as a row below. After both tasks land, re-running entry A additionally reaches only lines inside the rows Task 1 adds to 07 §2, §6 and §7 and the note Task 2 adds to product 05; any other new hit is a defect.

| # | Site (path + quoted anchor) | Copy | Evidence | Disposition | Owning task or reason |
|---|---|---|---|---|---|
| 1 | `research/architecture-research/07-recommendation.md` → `## 2. Resolved disagreements` table | — | entry B, Scope item 1 | `change` | Task 1 — adds row 26 |
| 2 | `research/architecture-research/07-recommendation.md` → `## 6. Harness asks` table | — | entry B, Scope item 3 | `change` | Task 1 — adds three rows |
| 3 | `research/architecture-research/07-recommendation.md` → `## 7. Deferred mechanisms and their triggers` table | — | entry B, Scope item 2 | `change` | Task 1 — adds one row |
| 4 | `research/product-startup-research/05-harness-integration.md` → "**Status → board column (normative, owned by the harness, not the app):**" | — | entry A, `owned by the harness` / `board column`; entry B, Scope item 4 and `Sources:` | `change` | Task 2 — dated note under the line; the line itself and the sentence under the table ("so the app never has to know harness semantics") stay as written and are annotated by the note |
| 5 | `research/product-startup-research/05-harness-integration.md` → table header "`\| Board column \| Statuses \|`" | — | entry A, `board column` | `no-change` | the table stays as the harness's status vocabulary plus Studio's current default placement (prompt Scope item 4, "Do not rewrite the table"); annotated by the row 4 note directly above it |
| 6 | `research/product-startup-research/05-harness-integration.md` → "`devscene runs list --json [--remote]` \| Board columns" | — | entry A, `board column` | `no-change` | names the verb that feeds the board; claims no ownership of columns |
| 7 | `research/architecture-research/03-reactive-data-flow.md` → `### 6.` table row "Open issues (To Do)" | — | entry B, `Sources:` | `no-change` | describes polling open Issues for the To Do column; consistent with the decision. Task 1's §6 source-Issue-number row cites it as "03 §6" |
| 8 | `research/architecture-research/06-testing-and-tooling.md` → "status/phase mapping, board column rules" (`shared` · domain row) | — | entry A, `board column` | `no-change` | places column rules in Studio's `src/shared/domain`, which agrees with the decision |
| 9 | `research/architecture-research/06-testing-and-tooling.md` → "3–5 component tests (board columns, badge, log tail append)" | — | entry A, `board column` | `no-change` | Studio's own component tests; no ownership claim |
| 10 | `research/architecture-research/05-security-architecture.md` → "or an XSS controls the text the human approves" | — | entry A, `approv` | `no-change` | the native confirmation of an act the user is taking, not an approval flow or a Studio-held permission |
| 11 | `research/product-startup-research/07-additional-criteria.md` → "Org-owned repos need an org admin to approve the installation" | — | entry A, `approv` | `no-change` | GitHub's own App-installation approval; GitHub owns it, as the decision says |
| 12 | `research/product-startup-research/07-additional-criteria.md` → "org-approval friction for the GitHub App" | — | entry A, `approv` | `no-change` | same as row 11 |
| 13 | `research/product-startup-research/08-security.md` → "approve/merge PRs" (row A2) | — | entry A, `approv` | `no-change` | the user's GitHub permissions; agrees that GitHub owns roles and the merge is the human approval |
| 14 | `research/product-startup-research/08-security.md` → "get the human to approve something" (`question_<n>.md` row) | — | entry A, `approv` | `no-change` | a prompt-injection threat on clarification answers; no approval flow, no Studio permission |
| 15 | `research/product-startup-research/08-security.md` → "\| Board columns, status, analytics \|" (GitHub read model row) | — | entry A, `board column` | `no-change` | names what the GitHub read model feeds; claims no harness ownership of columns |
| 16 | `research/product-startup-research/09-anthropic-terms-licensing.md` → "Unless previously approved, Anthropic does not allow" | — | entry A, `approv` | `no-change` | Anthropic's terms; unrelated to runs or columns |
| 17 | `research/product-startup-research/09-anthropic-terms-licensing.md` → "only in materials we approve beforehand" | — | entry A, `approv` | `no-change` | trademark terms; unrelated |
| 18 | `research/product-startup-research/09-anthropic-terms-licensing.md` → "except as expressly approved by Anthropic" | — | entry A, `approv` | `no-change` | commercial terms; unrelated |
| 19 | `research/product-startup-research/09-anthropic-terms-licensing.md` → "OSI-approved Open Source license" (SignPath cross-reference) | — | entry A, `approv` | `no-change` | licence eligibility; unrelated |
| 20 | `research/product-startup-research/10-recommendation.md` → "Hosted-mode unknowns** (artifact proxy, org-approval friction" | — | entry A, `approv` | `no-change` | GitHub App installation approval; unrelated to runs |
| 21 | `research/product-startup-research/11-day0-signing.md` → "an OSI-approved Open Source license" | — | entry A, `approv` | `no-change` | licence eligibility; unrelated |
| 22 | `research/product-startup-research/11-day0-signing.md` → "an approver manually approves each signing request" | — | entry A, `approv` | `no-change` | SignPath's signing approval; unrelated to runs |
