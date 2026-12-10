### 2. `originOf` sits in `window/`, out of reach of the IPC branch's `ipc/register.ts`

**File:** `src/main/window/origin.ts` (`originOf`) — "export function originOf(url: string): string"; importers `src/main/window/hardening.ts` and `src/main/window/main-window.ts` — "import { originOf } from \"./origin\";"; test `src/main/window/__tests__/origin.test.ts` — "import { originOf } from \"../origin\";"

**Problem.** This branch introduced `originOf`, which computes the `<scheme>//<host>` origin because WHATWG `URL.origin` is `"null"` for `app:`. It placed the function at `src/main/window/origin.ts`. The architecture review (`devscene/architecture_reviews/main_feat_hardened_window_and_app_protocol/review_0.md`, Should Fix 1) flagged that placement and it was not acted on. The IPC branch needs the same origin check: its `ipc/register.ts` sender check runs against the injected `APP_ORIGINS` (07 §4.2 step 4). But `eslint.config.js` → `main.window` (`regex: "(^|/)window(/|$)(?!csp$)"`, applied to `src/main/{ipc,app,adapters}/**`) bans every `window/` import from `ipc/` except `window/csp`. As placed, the next branch would have to move code outside its own scope, duplicate it, or add an exemption.

**Placement chosen: `src/main/app/origin.ts`. Checked against the rules:**

- 07 §3.2 "`main/app` sees only `ports/` and `shared`" and `.claude/context/main.md` `## Dependencies` ("`app/` imports only `ports/` and `src/shared`"): `origin.ts` imports nothing, so it satisfies that rule.
- `eslint.config.js` block `src/main/{ipc,app,adapters}/**` applies to the moved file. It bans runtime `electron`, `child_process`, `node:fs` and `window/`, and `origin.ts` uses none of them. The `src/main/**/*.ts` base bans are met as well.
- `window/` → `app/`: no 07 §3.2 row and no `eslint.config.js` block forbids it. The `src/main/window/**` block restricts only `child_process` and `node:fs`.
- `ipc/` → `app/`: allowed too. `ipc/` handlers exist to call `app/` services (07 §3.1, `ipc/register.ts` "… service"), and the `{ipc,app,adapters}` block bans only `window/` (other than `csp`), not `app/`.
- `src/shared` is ruled out: its `tsconfig` has `types: []` and no DOM lib, so `URL` does not exist there. Neither `process/` (argv builders and runner) nor a new top-level folder is a better fit: 07 §3.1 lists no other folder that both `window/` and `ipc/` may import, and `.claude/context/conventions.md` "Where new code goes" says to follow that tree. 07 §3.1 describes `app/` as "services per area", and a pure helper is not a service. That gap is the one cost of this choice, so the file's header comment records why the helper lives there.
- No lint rule changes and no exemption are needed. Nothing else is added under `app/`.

**Fix:**

- [ ] Move `src/main/window/origin.ts` to `src/main/app/origin.ts` (use `git mv` so history follows). Do not change the body. Append one sentence to the existing header comment: `// Lives in app/ so both window/ and ipc/ (the sender check, 07 §4.2 step 4) may import it: ipc/ never imports window/ (07 §3.2).`
- [ ] Move `src/main/window/__tests__/origin.test.ts` to `src/main/app/__tests__/origin.test.ts` (`git mv`). Its import `from "../origin"` already resolves from the new folder, so leave the import and every case unchanged.
- [ ] `src/main/window/hardening.ts`: change `import { originOf } from "./origin";` to `import { originOf } from "../app/origin";`.
- [ ] `src/main/window/main-window.ts`: change `import { originOf } from "./origin";` to `import { originOf } from "../app/origin";`.
- [ ] Leave nothing at `src/main/window/origin.ts`: no re-export stub (`.claude/context/conventions.md` "no barrel (re-export-only) files"). After the change, `grep -rn "window/origin\|\"./origin\"" src tests` must find nothing in `src/main/window/`.
- [ ] Do not edit `eslint.config.js`.

The unit's own test file is the moved `src/main/app/__tests__/origin.test.ts`, run through the single-file command. The whole-tree typecheck (`tsc -b && eslint .`) checks that the new import paths resolve and that the moved file passes the `{ipc,app,adapters}` lint block.

- **Deviations from plan:** Plan specified `git mv` for both moves; the implementer contract forbids `git mv` / `git add` / `git rm`, so each new file was written with the file tools (bodies byte-identical apart from the one appended header sentence) and the old path removed with a plain `rm`. The committer stages both halves, so git still detects the rename.
