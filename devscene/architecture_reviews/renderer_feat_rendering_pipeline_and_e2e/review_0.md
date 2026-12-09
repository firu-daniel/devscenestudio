# Architecture review — iteration 0

## Must Fix

1. **The XSS corpus is browser-mode fixture data placed in the production `markdown/` folder, outside the lint-enforced fixture boundary** — `task_5_plan.md` (and the paths `task_6_plan.md`, `task_10_plan.md` and `renderer_feat_rendering_pipeline_and_e2e_story_plan.md` `## Context` restate). Rule sources: `.claude/context/renderer.md` `## Layout and naming`, `## Dependencies` and `## The StudioApi seam`; `.claude/context/tests.md` `## What this layer owns, and what it does not`; `.claude/context/conventions.md` `## Dependency direction`.

   Task 5 creates `src/renderer/markdown/xss-corpus.ts`, a module that is, in its own words, "test data that no production module imports", whose only consumers are the `xssCorpus` browser-mode scenario (Task 6) and the Playwright spec (Task 10). The conventions assign that responsibility elsewhere:
   - `.claude/context/renderer.md` `## Layout and naming` gives `src/renderer/markdown/` the HTML path (`SafeMarkdown.tsx`, `policy.ts`; 07 §3.1 adds `ansi.ts`), and nothing else.
   - `.claude/context/renderer.md` `## The StudioApi seam` says browser-mode scenarios live in `src/renderer/studio/fixtures/`. `.claude/context/tests.md` repeats it: "renderer fixtures and scenarios. They live in `src/renderer/studio/fixtures/` and belong to the `renderer` layer". The corpus rows are the payload of that scenario. The task prompt says so too: "The fixtures carry them in Issue bodies and log lines".
   - `.claude/context/renderer.md` `## Dependencies` says fixture code is reachable only from `main.tsx` and `studio/`, and `.claude/context/conventions.md` `## Dependency direction` says "Boundaries are enforced by tools … not by prose". `eslint.config.js` enforces the fixture boundary only on the `**/studio/fixture*` / `**/studio/fixtures/**` paths (`renderer.fixtures`). A copy in `markdown/` falls outside that ban, so any `features/`, `state/`, `ui/` or `markdown/` module could import the 50 hostile payloads into the shipped Electron bundle without a lint error. The plan replaces the tool with a one-off `git grep` in Task 5's and Task 6's Verification, which is the prose enforcement the conventions rule out.

   **Fix:**
   - In `task_5_plan.md`, move the module to `src/renderer/studio/fixtures/xss-corpus-rows.ts`. Any name works that does not collide with Task 6's `studio/fixtures/xss-corpus.ts` scenario file. Keep it import-free and keep its interface (`XssCorpusRow`, `XSS_CORPUS`, `XSS_CONTROLS`, `xssCorpusBranch`).
   - Move its test to `src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts`. The lint override for `src/renderer/studio/**` lets that test import both the rows and `../../../markdown/policy` / `../../../markdown/ansi`. A test left under `markdown/__tests__/` would fail the `renderer.fixtures` import ban.
   - Drop the `git grep -n "xss-corpus"` Verification bullet. The lint ban now covers the file.
   - Update the dependent paths:
     - `task_6_plan.md`: the scenario's import becomes `./xss-corpus-rows`.
     - `task_10_plan.md`: the spec imports `../../../src/renderer/studio/fixtures/xss-corpus-rows`. `tests/` may import renderer source (`.claude/context/tests.md` `## Dependencies`).
     - The story index `## Context` paragraph "**The corpus**": the new path.
     - Each Depends-on paragraph that names the old path (Tasks 6 and 10).

## Should Fix

_None._

## Nice to Have

_None._
