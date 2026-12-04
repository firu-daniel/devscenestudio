# Research: board columns are Studio's, roles are GitHub's, enforcement is the harness's

Recorded while scoping #4's Day 1 board item (owner decision, 2026-12-04), and updated the same day with the owner's decisions on roles, permissions and approvals (2026-12-04), taken after a team-features research in the DevScene repository. The decisions are stated here in full; nothing below needs that research to be read. This issue is a research-record change only, with no code. It goes before the board issue (#29) so that the board's plan reads the updated 07.

## Goal

Record in the architecture decision record who owns board columns, roles and permissions:

- **GitHub** owns identity and roles (repository roles, teams), and enforces pushes and merges.
- **The DevScene harness** maps its few actions (start a run, steer it, answer it) onto GitHub logins through its actor list, enforces that on remote runs, and owns the status enum and what each status means (the `--json` contract). It has no knowledge of columns, role names or approvals.
- **Studio** owns board columns, card placement, display names for roles, the layout per role and team views. It reads, and when it acts it acts as the signed-in user through the harness or `gh`. **It never decides who may do what.**
- **There is no approval flow**, in the harness or in Studio. A listed person moving an Issue to In progress (adding the trigger label) starts the run; the only human approval is the merge.

## Background

`research/product-startup-research/05-harness-integration.md` § "Status → board column" calls the status-to-column mapping "normative, owned by the harness, not the app", and says "the contract documents that mapping so the app never has to know harness semantics". The owner has revisited this:

- Columns may come to depend on the user's role (for example a lead's view against a developer's), so neither the column list nor its names will stay fixed. That is a presentation concern and belongs to Studio.
- The code already agrees: `columnOf` lives in Studio's `src/shared/domain/run.ts`.
- **Permissions cannot live in Studio** (owner decision, 2026-12-04): runs start from GitHub labels, `repository_dispatch`, the Run workflow form, watcher drops and local inboxes, and none of these passes through Studio, so a permission held only in Studio would be advisory UI.
- **Approving the start of work is dropped** (owner decision, 2026-12-04). Teams don't approve starting a task; starting a run only spends the credential, which the harness's actor list already gates, and people outside that list (outside contributors) have no write access anyway. An earlier draft of this issue used a manager's "Pending approval" column as its example; that example no longer applies.

## Scope

Changes under `research/` only:

1. **`07-recommendation.md` §2 (Resolved disagreements): add a row.**
   - Issue: who owns board columns, roles and permissions.
   - Positions: 05's "owned by the harness" against the owner's 2026-12-04 decision.
   - Decision: the four points of the Goal above.
   - Reason: from the Background above.
2. **`07-recommendation.md` §7 (Deferred mechanisms and their triggers): add a row.**
   - Mechanism: role-dependent board layout. Studio maps the user's GitHub role (`role_name` from `gh api repos/{o}/{r}/collaborators/{login}/permission`, and team where there is an organisation) to a display role and a column layout; placement moves from a constant to that layout. It needs open-string column ids.
   - Add when: role-dependent views are wanted.
   - From: this issue.
   - Also note in that row the shape the board is built with now (see #29): an ordered column list (`{ id, title }[]`) plus one placement function, both constants in `src/shared/domain`, so the screens don't change when the layout starts to depend on the role.
3. **`07-recommendation.md` §6 (Harness asks): add rows.**
   - A run's source Issue number, or `null` for a run started from a free-text prompt, on `runs list` / `runs show` / `runs watch --json`. For: placing an open Issue that has a run as that run's card rather than as a second To Do card. Status: **Planned** in DevScene's `cli feat_runs_json_contract` issue, which now carries F-1 together with these fields.
   - `startedBy` and `pausedBy` on the same verbs. For: showing who acted on a run. Status: **Planned** there too.
   - Whether the signed-in user is on the repository's actor list (`DEVSCENE_RUN_ACTORS`), reported by the harness so Studio need not read Actions variables. For: greying out start and control actions the harness would refuse. Greying out is a courtesy; the harness's refusal stays the authority. Status: **Planned** there too.
4. **`05-harness-integration.md` § "Status → board column": add a dated note under the heading.** It says the ownership claim is superseded by 07 §2 (the new row) and that the table stays as the harness's status vocabulary plus Studio's current default placement. Do not rewrite the table or the rest of 05: it is a research record.

## Out of scope

- Any code change, including `columnOf` and the board itself (that is #29).
- Roles, role-dependent layouts or creating Issues from the board: only the deferral and its trigger are recorded.
- Any approval column or approval flow: dropped, not deferred.
- Editing files under `research/*/reviews/`.

## Done when

- 07 has the new §2, §6 and §7 rows, and 05 has the dated note. Each points at the other.
- No other research file contradicts the decision. A search for "owned by the harness", "board column" and "approval" under `research/` (excluding `reviews/`) turns up no unannotated claim of harness ownership of columns, and no claim that Studio owns permissions or approvals.
- No file outside `research/` changes. `research/` is in `.prettierignore`, so its tables stay hand-formatted.

Sources: `research/architecture-research/07-recommendation.md` §2, §6, §7; `research/product-startup-research/05-harness-integration.md` § "Status → board column"; `research/architecture-research/03-reactive-data-flow.md` §6 ("Open issues (To Do)").




---

Started from https://github.com/firu-daniel/devscenestudio/issues/28 by @firu-daniel, who applied the label `devscene` at 2026-12-04T19:16:28Z. This is the issue's text at that moment; later edits to the issue do not reach this run.
