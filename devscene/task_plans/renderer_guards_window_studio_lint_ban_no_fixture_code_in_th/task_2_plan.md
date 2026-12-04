### Task 2 — Ban `window.studio` reads in the renderer outside `studio/ipc.ts` in `eslint.config.js`

**Goal:** Make ESLint reject any read of `window.studio` in `src/renderer/**/*.{ts,tsx}`, except in `src/renderer/studio/ipc.ts` (`createIpcStudio`), the one module allowed to read the preload's object. Every other module reaches `StudioApi` through `getStudio()` (`.claude/context/conventions.md` `## Cross-layer flow`; `.claude/context/renderer.md` `## The StudioApi seam`; 07 §3.2 renderer rows). Today only the comment in `src/renderer/global.d.ts` ("Read only by studio/ipc.ts") states this rule. After this task a tool enforces it, as `.claude/context/conventions.md` `## Dependency direction` requires ("A new boundary rule lands as … an `eslint.config.js` block").

**Depends on:** nothing. This task is independent of Task 1 (the fixture marker) and Task 3 (the build check). It touches only `eslint.config.js`.

**Where this task stops.** It does not edit any renderer source. `src/renderer/studio/ipc.ts` already reads `window.studio` and stays as it is, and no other renderer module reads it today. So the ban lands with zero existing violations. Main-process lint bans are out of scope (07 §4.2 step 1).

### Targets

- `eslint.config.js`: add the `window.studio` ban, add the `ipc.ts` exemption, and restate the ban in the `policy.ts` block.

**Work:**

- [ ] **Add a shared constant.** Next to `HTML_SINKS` and `CREATE_POLICY`, add a `STUDIO_GLOBAL` array of `no-restricted-properties` entries:
  - `{ object: "window", property: "studio", message }`;
  - the same entry with `object: "self"`;
  - the same entry with `object: "globalThis"`.

  Use one message for all three: `"Reach StudioApi through getStudio(); only src/renderer/studio/ipc.ts reads window.studio."` Add a one-line comment citing 07 §3.2 and `src/renderer/global.d.ts`. `no-restricted-properties` also covers computed access with a literal key (`window["studio"]`) and destructuring (`const { studio } = window`), so no `no-restricted-syntax` selector is needed.
- [ ] **Extend the renderer block.** In the block with `files: ["src/renderer/**/*.{ts,tsx}"]`, change `no-restricted-properties` to `["error", ...HTML_SINKS, CREATE_POLICY, ...STUDIO_GLOBAL]`.
- [ ] **Restate the ban in the `policy.ts` block.** That block (`files: ["src/renderer/markdown/policy.ts"]`) replaces the renderer block's `no-restricted-properties` options for that file, because the last block wins and options are replaced (`eslint.config.js` header note). Change it to `["error", ...HTML_SINKS, ...STUDIO_GLOBAL]` so `policy.ts` keeps the new ban.
- [ ] **Add the `ipc.ts` exemption.** Add a block under the comment "The two security choke points" (or a one-line comment of its own naming `ipc.ts` as the one `window.studio` reader): `{ files: ["src/renderer/studio/ipc.ts"], rules: { "no-restricted-properties": ["error", ...HTML_SINKS, CREATE_POLICY] } }`. It restates the HTML-sink and `createPolicy` bans and leaves out only `STUDIO_GLOBAL`. Exempt no other file: `src/renderer/studio/__tests__/ipc.test.ts` sets the property with `Object.defineProperty(window, "studio", …)`, which is not a member read, and it lints clean under the ban.

**Verification:**

- **Probe that the rule fires.** Create a temporary violating file at `src/renderer/lint-probe.ts` with three reads, in a form `tsc` accepts so ESLint gets to run (`npm run check` is `tsc -b && eslint …`):
  - `export const viaWindow = window.studio;`
  - `export const viaSelf = self.studio;`
  - `const { studio } = window; export const viaDestructure = studio;`

  Run `bash devscene-scripts/typecheck.sh`. It reports `FAIL`, and the ESLint output shows `no-restricted-properties` with the message `Reach StudioApi through getStudio(); only src/renderer/studio/ipc.ts reads window.studio.` on each of the three lines.

  Leave `globalThis.studio` out of the probe: `tsc` already rejects it, since `studio` is declared on `Window` only, so it would stop the run before ESLint. Its `STUDIO_GLOBAL` entry is belt-and-braces.
- **Remove the probe and confirm the tree passes.** Delete `src/renderer/lint-probe.ts` and rerun `bash devscene-scripts/typecheck.sh`. It reports `PASS`, which shows that:
  - `src/renderer/studio/ipc.ts` is exempt;
  - every other renderer file, including `ipc.test.ts` and `policy.ts`'s block, lints clean.

  The probe file is never committed: `git status --porcelain` shows no `src/renderer/lint-probe.ts`.

**Deviations from plan:**

- `STUDIO_GLOBAL` is built by mapping `["window", "self", "globalThis"]` onto one shared `STUDIO_GLOBAL_MESSAGE`. It yields the same three `{ object, property: "studio", message }` entries as three literal ones would.
- Probe run, with the three violating reads in place: `bash devscene-scripts/typecheck.sh` printed `FAIL: typecheck (exit 1)`. ESLint reported `no-restricted-properties` with the plan's message at `lint-probe.ts` 1:26 (`window.studio`), 2:24 (`self.studio`) and 3:7 (the destructure). Nothing else failed.
- Evidence downgrade. Deleting the probe (`rm src/renderer/lint-probe.ts`) was refused by the tool layer ("Permission to use Bash has been denied because Claude Code is running in don't ask mode"). I replaced the probe's content with `export {};` and reran `bash devscene-scripts/typecheck.sh`, which printed `PASS: typecheck`. So the "tree passes" claim rests on a run with a neutral `src/renderer/lint-probe.ts` still present. That file does not touch the `ipc.ts` exemption or any other file's lint result. The "no `lint-probe.ts` in `git status --porcelain`" bullet is **not met**: the file is still untracked. It must be deleted before commit and must never be staged.
- **Inspect the config.** In `eslint.config.js`, every block that sets `no-restricted-properties` for a `src/renderer` file includes `...STUDIO_GLOBAL`, except the `src/renderer/studio/ipc.ts` block. The check: `grep -n "no-restricted-properties" eslint.config.js` returns only lines whose block either spreads `STUDIO_GLOBAL` or is the `ipc.ts` exemption.
