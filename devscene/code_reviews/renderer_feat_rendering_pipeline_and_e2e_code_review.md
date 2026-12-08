# Code Review: renderer_feat_rendering_pipeline_and_e2e

## Context

**Branch:** `renderer_feat_rendering_pipeline_and_e2e`
**Date:** 2026-12-08
**Reviewed:** the whole branch diff against the default branch `dev`. The checkout has no local `dev` ref, so the base was `origin/dev`. The diff covers 35 files across all five layers, in eleven tasks:
- `shared`: `IssueDetail` as `RunDetail.issue`, and the `AnsiColor` enumeration under `src/shared/domain/enums/ansi/`.
- `main`: the 05 §4 `CSP` constant with Trusted Types, plus its new `csp.test.ts`.
- `renderer`: `markdown/policy.ts` with the `studio-purify` and `studio-html` policies, `SafeMarkdown.tsx`, `markdown/ansi.ts`, the ANSI palette in `styles.css`, the lazy run-detail route, the Issue body section, ingest-time span parsing in `use-log-tail.ts` / `LogTail.tsx`, Issue bodies in every scenario, and the 50-row `xssCorpus` scenario with its controls.
- `tests`: `page-guard.ts`, `screens.spec.ts` and `xss-corpus.spec.ts`.
- `general`: `vite.config.ts`, which serves `CSP` as the `vite preview` header and a derived dev-only CSP from `configureServer`.

17 run-artifact files excluded from the reviewed diff.

**Pipeline.** The code matches 05 §3 and the task prompt's "Decided" list:
- markdown-it is configured with `html: false` and `linkify: true`, and every image is rewritten to a link.
- DOMPurify runs in default mode with the fixed `ALLOWED_TAGS`, `ALLOWED_ATTR` (`href`, `title`, `class`, `alt`) and `ALLOWED_URI_REGEXP = /^(https:|#)/`.
- DOMPurify gets the module-private `studio-purify` policy, never `null`. Both policies are claimed at module load and match the CSP's `trusted-types` list exactly.
- `dangerouslySetInnerHTML` appears only in `SafeMarkdown.tsx`, and `createPolicy` only in `policy.ts`.
- Only the lazy run-detail chunk imports `SafeMarkdown` and `policy.ts`. The board's static imports reach only `features/run-detail/paths`.
- The ANSI parser is pure, its palette is closed, it drops OSC/DCS/SOS/PM/APC, and the log tail renders its spans as text nodes with no inline style.
- `xss-corpus-rows.ts` has 50 rows plus two positive controls, stays import-free, and is imported only by `studio/fixtures/` and the tests. The `eslint.config.js` fixtures ban keeps it out of production modules.

**Tests.** Every changed renderer, main and fixture module has a test, and the tests sit beside their modules:
- `policy.test.ts` covers the Trusted Types stub wiring and the jsdom output.
- `ansi.test.ts`, `SafeMarkdown.test.tsx`, `LogTail.test.tsx`, `use-log-tail.test.ts`, `RunDetailScreen.test.tsx`, `App.test.tsx`, `fixture.test.ts`, `scenarios.test.ts` and `xss-corpus-rows.test.ts` cover the rest of the renderer.
- `src/main/window/__tests__/csp.test.ts` covers the `CSP` constant.

No test reads a tree of files. `xss-corpus-rows.test.ts` reads one fixed file through `?raw`, so it needs no `treeGuards` entry. This review ran no suite; Run gates establishes whether the tests pass. Only the PR's CI `e2e` job proves the Playwright claims, as the story's Context says: every screen under the enforced CSP, the corpus gate (0 Trusted Types violations, 0 executions or dialogs, 0 off-origin requests, 0 `javascript:` hrefs) and the served header.

**Scope.** No workflow files changed, as the ledger's Run-scope lesson requires. Nothing in `src/main` changed beyond `csp.ts`. The new enumeration follows the ledger's Code-shape lesson.

**Phases.** `phases.parity` is `false`, so the parity checks did not apply. Two-pass reconciliation ran, but the supplied `per_task_findings_root` does not exist on this branch, so Pass 2 had nothing to reconcile.

**Pass 0.** The grep-sweep half was disabled because its regex table is an unfilled stub. The new-exported-symbol caller check found a caller outside the defining file for every new export. `isAnsiClassToken` is called only from tests, which is expected: it is the renderer's palette oracle, and the renderer is the top layer.

One finding remains.

---

## Phase 2 Readiness — Ordered Fix List

**This section is the single source of truth for the per-item fix loop.** The orchestrator walks the `[ ]` entries below from top to bottom. **Only the committing role flips a marker** to `[x]`, as that fix's commit lands. In every flow that dispatches a `committer` agent, that agent flips it. In the supervised fix flow, which dispatches none, the orchestrator does. `[ ]` markers anywhere else, such as sub-step bullets inside a per-finding file, are informational progress markers for the implementer. The loop never iterates over them, and the committer never touches them.

Each entry resolves to `devscene/code_reviews/renderer_feat_rendering_pipeline_and_e2e_code_review/finding_<K>.md` through its `**Finding K**` reference.

1. [ ] **Finding 1** — Replace the "Task 9's" / "Task 10's" references in two fixture comments with the spec file paths _(layer: renderer)_

---

## Must Fix

_None._

---

## Should Fix

### 1. Two fixture source comments cite plan task numbers ("Task 9's", "Task 10's") instead of the spec files they mean
→ [finding_1.md](renderer_feat_rendering_pipeline_and_e2e_code_review/finding_1.md)

---

## Nice to Have

_None._

---

## Out of scope / verified-OK (intentional divergences / call-outs)

`phases.parity` is `false`, so there is no reference implementation to diverge from and this section has no divergence call-outs.
