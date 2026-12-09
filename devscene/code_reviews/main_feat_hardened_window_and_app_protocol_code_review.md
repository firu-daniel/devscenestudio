# Code Review: main_feat_hardened_window_and_app_protocol

## Context

**Branch:** `main_feat_hardened_window_and_app_protocol`
**Date:** 2026-12-09
**Reviewed:** the whole branch diff against the default branch, `dev` (`devscene.config.json` → `defaultBranch`). Only the remote-tracking ref `origin/dev` exists in this checkout, so the diff base was `origin/dev...HEAD`, merge base `0b2bf79`. The diff covers the following, plus the unit tests that ship with each:

- the main-process lint bans in `eslint.config.js` (Tasks 1 and 10)
- `window/origin.ts`, `window/hardening.ts`, `window/app-protocol.ts` and `window/main-window.ts` (Tasks 2, 3 and 5)
- the logger `log/logger.ts` (Task 4)
- the rewritten composition root `src/main/main.ts` (Task 6)
- the `index.html` and `csp.ts` comment corrections (Task 7)
- the two `_electron` specs and their launch helper (Tasks 8 and 9)
- the removal of the `studio-csp-meta` plugin from `vite.config.ts` (Task 10)

17 run-artifact files excluded from the reviewed diff.

**Tests.** Every new `src/main` module has its `__tests__/` unit test, as `.claude/context/main.md` `## Done` and `.claude/context/conventions.md` `## Testing bar` require. `src/main/main.ts` is the composition root and has none. This review runs no suite; whether the tests pass is for the Run gates phase to establish. The `_electron` specs are Playwright, so they sit outside the harness gate and are proven only by the `e2e-electron` CI job, which is already on `dev`. No test the branch adds reads a tree of repository files, so no `treeGuards` entry is owed.

**Scope and decisions.** The task prompt's decisions all hold in the diff:

- the bans land first;
- `APP_ORIGINS` is `['app://studio']` alone, computed once in `main.ts` and injected;
- `secureWebPreferences` and `applySessionPolicy` match the decided table;
- `registerSource` serves the bundle with the `CSP` header, and the scheme is never `bypassCSP`;
- the meta CSP and `loadFile` are gone;
- nothing beyond the window lands.

**Parity.** `phases.parity` is `false`, so there is no reference to compare against.

**Pass 0.** The grep half's regex list is unfilled, a configuration gap. Its candidate classes were checked by reading the hunks instead. The caller check found every new export wired except `APP_SCHEME` and `APP_HOST`, which are used only in their own file (Finding 3).

**Pass 2.** The per-unit findings root `devscene/task_plan_point_reviews/main_feat_hardened_window_and_app_protocol_task_plan/` does not exist, so the reconciliation was a no-op.

**Untracked files.** The working tree holds untracked `probe.ts` files under `src/main/{app,ipc,log,window}/` and `src/preload/`. They are not in the branch diff and were not reviewed.

Three findings remain, none of them Must Fix. The most important is Finding 1: every denial log line silently loses which denial fired. The denials themselves are still enforced.

---

## Phase 2 Readiness — Ordered Fix List

1. [x] **Finding 1** — Log the denial kind under a non-reserved key (`{ kind: event, url }`) in `main.ts`'s `onDenied` _(layer: main)_
2. [ ] **Finding 3** — Un-export `APP_SCHEME` / `APP_HOST` and derive `APP_ORIGIN` / `APP_ENTRY_URL` from them _(layer: main)_
3. [ ] **Finding 2** — Widen the `NEW_BROWSER_WINDOW` and `IPC_MAIN` lint selectors to the member-expression form _(layer: general)_

---

## Must Fix

None.

---

## Should Fix

### 1. The `denied` log line drops which denial fired, because the logger's head overwrites the `event` detail key
→ [finding_1.md](main_feat_hardened_window_and_app_protocol_code_review/finding_1.md)

### 2. The `new BrowserWindow` and `ipcMain` lint bans match only one syntactic form, so an injected constructor or a namespace import bypasses them
→ [finding_2.md](main_feat_hardened_window_and_app_protocol_code_review/finding_2.md)

---

## Nice to Have

### 3. `APP_SCHEME` and `APP_HOST` are exported with no caller outside their file, and `APP_ORIGIN` / `APP_ENTRY_URL` restate them as literals
→ [finding_3.md](main_feat_hardened_window_and_app_protocol_code_review/finding_3.md)

---

## Out of scope / verified-OK (intentional divergences / call-outs)

`phases.parity` is `false`, so there is no reference to diverge from and this section has no call-outs.
