### Task 4 — Add the main logger as a plain module in `src/main/log/`

**Goal:** Give the main process its logger: a plain module, not a port, that appends to Studio's own log file under a directory the composition root injects (07 §2 rows 12 and 22; 07 §3.1 `log/` "logger (plain module, not a port; log dir injected by main.ts)"; `.claude/context/main.md` `## Layout and composition root`). `log/` is one of the three folders where `node:fs` is allowed (Task 1's ban), and the logger appends asynchronously, never with a `*Sync` call (07 §3.2).

**Where this task stops.** This task creates the module only. **Task 6** creates the logger in `main.ts` from `app.getPath("logs")` and hands its methods to `applySessionPolicy` as `onDenied`. Task 6 also logs startup and `render-process-gone`. The logger imports nothing from Electron, not even types: it takes a directory string.

### Targets

- `src/main/log/logger.ts` (new).
- `src/main/log/__tests__/logger.test.ts` (new).

**Work:**

- [ ] **`logger.ts` exports `interface Logger` and `createLogger`.** The interface is `{ info(event: string, detail?: Readonly<Record<string, unknown>>): void; warn(…same): void; error(…same): void; flush(): Promise<void> }`. The factory is `createLogger(dir: string, now: () => Date = () => new Date()): Logger`.
  - Each call appends one JSON line, `{"t":<ISO time>,"level":"info"|"warn"|"error","event":…,…detail}`, to `path.join(dir, "main.log")`.
  - Writes go through `node:fs/promises`: `mkdir(dir, { recursive: true })` once, before the first append, then `appendFile`. They are chained on one promise, so lines land in call order. `flush()` resolves when the chain drains.
  - A failed write never throws to the caller. It is reported once through `console.error` (`.claude/context/main.md` `## Not determined` leaves `console` in main open, and this is its only use).
  - Declare no level union type. The three methods each write their own literal, as the lessons ledger's "Code shape" entry requires.
  - The header comment cites 07 §2 rows 12 and 22. It also states that the logger only appends to Studio's own file under the injected directory, never under a repository path.
- [ ] **`__tests__/logger.test.ts`, in Vitest's `node` project, with a real temporary directory** (`mkdtemp` under `os.tmpdir()`, removed in `afterEach`). It asserts:
  - three calls followed by `flush()` produce three JSON lines in call order;
  - each line carries `t` from the injected clock, plus `level`, `event` and the detail fields;
  - a directory that does not exist yet is created;
  - a write into an unwritable path (a regular file used as `dir`) neither throws nor rejects `flush()`.

**Verification:**

- `bash devscene-scripts/test.sh src/main/log/__tests__/logger.test.ts` passes.
- `bash devscene-scripts/typecheck.sh` passes, which shows Task 1's `node:fs` ban admits `log/`. Grep `src/main/log/logger.ts` for `Sync(` and find none.
