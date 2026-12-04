# Story: Renderer guards — `window.studio` lint ban, no fixture code in the Electron build

## Context

This branch makes the browser-mode seam hard to bypass by accident (Issue #13, child of #14). It adds two guards. Neither changes runtime behaviour in Electron.

1. **A lint ban on `window.studio`.** In `src/renderer`, only `src/renderer/studio/ipc.ts` (`createIpcStudio`) may read `window.studio`. Every other renderer module reaches `StudioApi` through `getStudio()` (`.claude/context/conventions.md` `## Cross-layer flow`; `.claude/context/renderer.md` `## The StudioApi seam`). Today only a comment in `src/renderer/global.d.ts` states this ("Read only by studio/ipc.ts"). After this branch, `eslint.config.js` enforces it with `no-restricted-properties`, which is what 07 §3.2 asks for: "boundaries are enforced by tools".
2. **A check that the Electron renderer build carries no fixture code.** `src/renderer/main.tsx` (`createStudio`) loads `./studio/fixture` through a dynamic `import()` behind `import.meta.env.MODE === "browser"`, so `npm run build` should drop it (07 §2 row 14). Nothing verifies that today. The tree also has no fixture marker string, so this branch introduces one: `FIXTURE_MARKER = "studio-browser-fixture"` in `src/renderer/studio/fixture.ts`. It is kept live in the browser bundle by prefixing the fixture adapter's two error messages with it. A small script, `scripts/check-fixture-marker.mjs`, then searches a build output folder for that literal, and CI's `checks` job runs it:
   - on `dist/renderer`, where the marker must be absent;
   - on `dist/browser`, where the marker must be present. This is a positive control, so the check cannot pass vacuously.

   The release assertion on the packaged app (07 §4.2 step 10) stays out of scope, as do main-process lint bans (07 §4.2 step 1).

The work is three single-layer tasks, in the configured layer order with the catch-all layer last:

- **Task 1 (`renderer`)** owns the marker: its literal, where it lives and how it stays in the browser bundle.
- **Task 2 (`general`)** owns the lint ban in `eslint.config.js`. It is independent of Tasks 1 and 3.
- **Task 3 (`general`)** owns the check script, a `devscene-scripts/` wrapper that runs both builds and both directions of the check in one plain invocation (the implementer's way to exercise the check under the run's permission profile), and the CI wiring. It depends on Task 1 for the marker literal, which it restates byte for byte.

One `eslint.config.js` property shapes Task 2. When several blocks set the same rule for a file, the last one wins and options are replaced rather than merged (`eslint.config.js` header note; `.claude/context/conventions.md` "Scripts and tooling"). So the `ipc.ts` exemption block must restate the HTML-sink and `createPolicy` bans it still needs. The existing `src/renderer/markdown/policy.ts` block, which also sets `no-restricted-properties`, must add the new ban or it would silently drop it.

**Top risks:**

- **A fixture check that passes vacuously.** This can happen because the marker disappears from the fixture code (a reworded message, or a minifier dropping an unused constant), because the literal in the script drifts from the source, or because a missing `dist/renderer` folder is read as "no marker found". Task 1 pins the literal with a unit test. Task 3 makes a missing or empty folder an error (exit 2) and runs the `--expect-present` positive control on `dist/browser` in CI.
- **An `ipc.ts` exemption that removes more than the `window.studio` ban.** Because of last-block-wins, the exemption could drop other bans for `ipc.ts`, and the `policy.ts` block could drop the new ban. Task 2 restates the needed bans in both blocks.
- **The marker leaking into the Electron bundle.** This happens if any module outside the fixture path spells the literal. Task 1 keeps it in `src/renderer/studio/fixture.ts` alone, and the Task 3 check run on `dist/renderer` is the evidence.

## Phase 2 Readiness — Ordered Fix List

**This section is the single source of truth for the implementation loop.** The orchestrator walks the `[ ]` entries below from top to bottom.

- **Only the committing role flips a marker** from `[ ]` to `[x]`, as that task's commit lands. That role is the `committer` agent in every flow that dispatches one, and the orchestrator itself in the supervised flow, which dispatches none.
- **No implementer changes a marker here**, or edits any other line of this section, in an index a run is iterating.
- **`[ ]` markers anywhere else are informational only.** This includes sub-step bullets inside the per-task files. They are progress markers for the implementer, never the iteration source, and the committer does not touch them.

Each entry resolves 1:1 to a self-contained `devscene/task_plans/renderer_guards_window_studio_lint_ban_no_fixture_code_in_th/task_<K>_plan.md` file. Entries are ordered bottom-up by ship sequence, with the catch-all layer last.

1. [x] **Task 1** — Add `FIXTURE_MARKER` to the fixture adapter and keep it live in the browser bundle _(layer: renderer)_ _(points: 8)_
2. [x] **Task 2** — Ban `window.studio` reads in the renderer outside `studio/ipc.ts` in `eslint.config.js` _(layer: general)_ _(points: 10)_
3. [x] **Task 3** — Add the fixture-marker build check, its `devscene-scripts` wrapper, and the CI `checks` steps _(layer: general)_ _(points: 15)_
