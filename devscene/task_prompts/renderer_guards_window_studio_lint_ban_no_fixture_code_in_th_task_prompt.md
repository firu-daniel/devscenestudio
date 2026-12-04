# Renderer guards: window.studio lint ban, no fixture code in the Electron build

Part of #14 "Day 1: board data foundations (browser mode)". Independent of the other child issues; needs only the `getStudio()` seam (Day 1 of #4 "Validation spike (Issue #1 item 1a): checklist").

## Goal

Make the browser-mode seam hard to bypass by accident.

## Scope

- Lint: no renderer module reads `window.studio` except `src/renderer/studio/ipc.ts` (`no-restricted-properties` or `no-restricted-syntax`, in `eslint.config.js`). Probe it with a violating file.
- A check that the Electron renderer build (`npm run build`, not `--mode browser`) contains no fixture code: grep `dist/renderer` for the fixture marker string. A small script, wired into CI's checks job. The packaged-app release assertion stays on Day 2 step 10.

## Out of scope

Main-process lint bans (Day 2 step 1), the other release assertions (Day 2 step 10).

## Done when

- The violating probe fails lint; removing it passes.
- The fixture check passes on `dist/renderer` and fails on `dist/browser`.

Sources: [07](https://github.com/firu-daniel/devscenestudio/blob/dev/research/architecture-research/07-recommendation.md) §3.2 (renderer rows), §2 row 14, §4.1 steps 2 and 4, §4.2 steps 1 and 10; [05](https://github.com/firu-daniel/devscenestudio/blob/dev/research/architecture-research/05-security-architecture.md) §1, §5.


---

Started from https://github.com/firu-daniel/devscenestudio/issues/13 by @firu-daniel, who applied the label `devscene` at 2026-12-04T10:40:57Z. This is the issue's text at that moment; later edits to the issue do not reach this run.
