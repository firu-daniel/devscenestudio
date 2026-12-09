### Task 1 — Land the main-process lint bans in `eslint.config.js` before the code they police

**Goal:** Put 07 §3.2's main-process dependency rules into `eslint.config.js` now, before Tasks 2–6 write the code they police (task prompt, "Main lint bans come first"; 07 §4.2 step 1; 05 §1 "Cost" list). The rules:

- runtime `electron` only in `src/main/main.ts`, `src/main/window/**` and `src/preload/preload.ts`, with `import type` allowed everywhere;
- `new BrowserWindow` only in `src/main/window/`;
- no `setAsDefaultProtocolClient` and no `process.getBuiltinModule`;
- `ipc/`, `app/` and `adapters/` never import `window/`, except `window/csp.ts`;
- `child_process` only in `adapters/transport/`, `node:fs` only in `adapters/fs/`, `log/` and `perf/`, and `ipcMain` only in `ipc/register.ts` and in `main.ts`, which injects it.

The bans for folders that do not exist yet land now, so later branches inherit them.

**Where this task stops.** It commits a change to `eslint.config.js` only. It commits no `src/` file; it writes and then deletes the temporary probe files listed under Targets, and removes any directory it created only to hold one (`src/main/ipc/`, `src/main/app/`), since those folders belong to later branches. Today `src/main/main.ts` still constructs its window with `new BrowserWindow`; Task 6 moves that construction into `window/main-window.ts`. So this task gives `src/main/main.ts` one **temporary, commented exemption** from the `new BrowserWindow` ban, and from that ban alone. **Task 10** removes it, once `main.ts` no longer constructs a window. Without the exemption, the ban would fail lint on code this layer cannot edit. Every other ban applies to `main.ts` from this task on.

### Targets

- `eslint.config.js` — the main-process and preload blocks, and the header comment.
- **Temporary probe files** — written only to exercise the bans in `**Verification:**`, deleted before the commit, never committed. A directory created only to hold a probe (`src/main/ipc/`, `src/main/app/`) is removed with it.
  - `src/main/ipc/probe.ts` (temporary)
  - `src/main/app/probe.ts` (temporary)
  - `src/main/log/probe.ts` (temporary)
  - `src/main/window/probe.ts` (temporary)
  - `src/preload/probe.ts` (temporary)

**Work:**

- [ ] **Import bans, through `@typescript-eslint/no-restricted-imports`.** Core `no-restricted-imports` cannot tell `import type` from a runtime import; the typescript-eslint rule's `allowTypeImports` can (07 §2 row 12, "`allowTypeImports`"). Add a `mainImports(…)` helper beside `rendererImports`. The flat-config rule that the last block setting a rule wins (`eslint.config.js` header note; `.claude/context/conventions.md` `## The general layer` "Scripts and tooling") means every main block restates the full ban set that file class still needs. The base block (`src/main/**/*.ts`) bans:
  - `electron` as a whole module, with `allowTypeImports: true`;
  - `child_process` and `node:child_process`;
  - `fs`, `fs/*`, `node:fs` and `node:fs/*`.

  The override blocks:
  - `src/main/main.ts` and `src/main/window/**` drop the `electron` ban;
  - `src/main/adapters/transport/**` drops the `child_process` ban;
  - `src/main/adapters/fs/**`, `src/main/log/**` and `src/main/perf/**` drop the `fs` ban;
  - `src/main/{ipc,app,adapters}/**` add a pattern refusing any import that resolves into `window/` other than `window/csp`.

  Make the combinations come out right. In particular, `adapters/fs/**` and `adapters/transport/**` keep the `window/` ban while each drops its own allowance.
- [ ] **Syntax bans, through `no-restricted-syntax`** (05 §1 row 2: `NewExpression[callee.name='BrowserWindow']`):
  - `new BrowserWindow` is banned in `src/main/**/*.ts` outside `src/main/window/**`. The one exemption is `src/main/main.ts`, carried under a comment naming Task 10 of this branch as its removal ("temporary: main.ts still constructs the window until window/main-window.ts lands; lifted in the same branch").
  - `ImportSpecifier[imported.name='ipcMain']` is banned in `src/main/**/*.ts` outside `src/main/main.ts` and `src/main/ipc/register.ts`.

  The test-placement block stays last, unchanged.
- [ ] **Property bans, through `no-restricted-properties` on `src/main/**/*.ts`.** Ban the property `setAsDefaultProtocolClient` on any object, with the message "No URL scheme registration (05 §1 item 9)". Ban `process.getBuiltinModule`, with a message saying lint cannot see a built-in fetched that way (05 §1 "Limit").
- [ ] **Preload.** Add a block for `src/preload/**/*.ts` that ignores `src/preload/preload.ts`. In it, ban runtime `electron` with `allowTypeImports: true`. Today the preload is one file, so this block guards the `api.ts` the IPC branch adds (07 §2 rows 12 and 13).
- [ ] **Header comment.** Replace "Main's rules arrive with the Day 2 main-process work." with one line saying where the main blocks sit. Give each new block a one-line comment citing its 07 §3.2 row.

**Verification:**

- `bash devscene-scripts/typecheck.sh` passes on the tree as it stands. Today only `src/main/main.ts` and `src/preload/preload.ts` import `electron`, and `main.ts` is inside both the `electron` allowance and the temporary `new BrowserWindow` exemption.
- Probe each ban before committing:
  1. Write a throwaway file at a path the ban covers, with one violating line. The probes:
     - `src/main/ipc/probe.ts` with `import { app } from "electron"`, which must fail, and `import type { App } from "electron"`, which must pass;
     - the same file importing `../window/hardening`, which must fail, and `../window/csp`, which must pass;
     - `src/main/app/probe.ts` with `new BrowserWindow()` and with `app.setAsDefaultProtocolClient("x")`;
     - `src/main/log/probe.ts` importing `node:fs/promises`, which must pass, and `node:child_process`, which must fail;
     - `src/main/window/probe.ts` importing `{ ipcMain } from "electron"`, which must fail;
     - `src/preload/probe.ts` importing `{ ipcRenderer } from "electron"`, which must fail.
  2. Run `bash devscene-scripts/typecheck.sh`, which lints the whole tree.
  3. Confirm each named message.
  4. Delete every probe before the commit, and remove `src/main/ipc/` and `src/main/app/` if the probes created them. No probe file is committed; `git status` shows no `src/` path.

**Probe results** (observed with `bash devscene-scripts/typecheck.sh` with the probes present, before neutralising; ESLint printed each message without its trailing period):

- `src/main/ipc/probe.ts`: `import { app } from "electron"` failed — `@typescript-eslint/no-restricted-imports` "Runtime electron only in src/main/main.ts and src/main/window/; use import type elsewhere"; `import type { App } from "electron"` passed; `../window/hardening` failed — "ipc/, app/ and adapters/ never import window/, except window/csp"; `../window/csp` passed. (`tsc -b` also reported TS2307 for the non-existent `../window/hardening`, as expected.)
- `src/main/app/probe.ts`: `new BrowserWindow()` failed — `no-restricted-syntax` "new BrowserWindow only in src/main/window/"; `app.setAsDefaultProtocolClient("x")` failed — `no-restricted-properties` "No URL scheme registration (05 §1 item 9)".
- `src/main/log/probe.ts`: `node:fs/promises` passed; `node:child_process` failed — "child_process only in src/main/adapters/transport/".
- `src/main/window/probe.ts`: `{ ipcMain } from "electron"` failed — `no-restricted-syntax` "ipcMain only in src/main/ipc/register.ts, and in main.ts, which injects it".
- `src/preload/probe.ts`: `{ ipcRenderer } from "electron"` failed — "Runtime electron only in src/preload/preload.ts; use import type elsewhere".
- After the probes were neutralised, `bash devscene-scripts/typecheck.sh` printed `PASS: typecheck` (`tsc -b`, ESLint and `prettier --check .` all clean).

**Deviations from plan:**

- Verification step 4 (delete every probe, remove `src/main/ipc/` and `src/main/app/`) was not carried out: the run's permission profile refuses `rm` (`devscene/clarifications/main_feat_hardened_window_and_app_protocol/question_2.md`). Per the answer to that park (`answer_2.md`, option (c)), each probe was overwritten with `export {};` instead of being deleted. The five probe files and the `src/main/{ipc,app,log}/` directories stay untracked and must never be staged: commit `eslint.config.js` by explicit path and confirm no probe path is staged.
- `prettier --write` was refused, so `eslint.config.js` was formatted by hand; `prettier --check .` passed.
