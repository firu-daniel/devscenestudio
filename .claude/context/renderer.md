# The `renderer` layer

> **Read this when:** the change you are implementing or reviewing lands in `src/renderer` — the React UI, its state, its routes, or the `StudioApi` adapters (IPC and browser-mode fixture). **Skip when:** it lands in `src/shared`, `src/main`, `tests/` or the `general` layer; the rules that span every layer are in `.claude/context/conventions.md`, which this file assumes has been read.

**Purpose.** The rules this layer's implementer and its reviewer both read before they start. A task assigned to `renderer` is held to what is written here and to the cross-layer document.

## What this layer owns, and what it does not

- **Owns:** the React 19 UI running in a Chromium renderer and, unchanged, in a plain browser (browser mode); its state (Zustand mirror, TanStack Query reads); hash routes; the `StudioApi` adapters in `src/renderer/studio/`. _(`src/renderer/tsconfig.json` header comment; `src/renderer/main.tsx` (`createStudio`); 07 §3.1 `renderer/`)_
- **Does not own:** any privileged act, file or process access, polling, harness or `gh` parsing (main); the `StudioApi` contract types, channels and intents (`src/shared/contract/`); native confirmations (main). A task here that needs one of those is mis-assigned. _(07 §1 "It cannot touch files or start processes", §2 row 2; cross-layer document `## Cross-layer flow`)_

## Dependencies

- **Imports only `src/shared` from outside this folder.** The project references `../shared` alone, has the DOM lib and `vite/client` types and no Node types. The cross-layer document owns the rule. _(`src/renderer/tsconfig.json` (`references`, `types`); cross-layer document `## Dependency direction`)_
- **No `electron`, no `node:*`** in any renderer file; lint enforces it. The cross-layer document owns the rule. _(cross-layer document `## Dependency direction`)_
- **`src/renderer/features/`, `src/renderer/state/` and `src/renderer/ui/` never import `studio/ipc` or `studio/fixture*`; `src/renderer/ui/` additionally never imports `src/renderer/state/`.** Lint-enforced. _(07 §3.2 "Renderer `features/`, `state/`, `ui/` never import `studio/ipc` or `studio/fixture*`")_
- **Fixture code is loaded by `src/renderer/main.tsx`, through a dynamic `import()`, and inside `src/renderer/studio/`** (the fixture adapter imports its scenarios); no other renderer module imports it. _(`src/renderer/main.tsx` (`createStudio`); `src/renderer/studio/fixture.ts` `from "./fixtures"`; 07 §3.2)_
- **`src/renderer/ui/` never calls `getStudio()`** — it is presentational and gets data through props. Review-enforced. _(07 §3.1 `ui/` "no StudioApi, no state/")_

## Layout and naming

- `src/renderer/main.tsx` — composition root. `src/renderer/studio/` — `src/renderer/studio/studio.ts` (`installStudio`/`getStudio`), `src/renderer/studio/ipc.ts`, `src/renderer/studio/fixture.ts`, `src/renderer/studio/fixtures/` (scenarios). `src/renderer/state/` — stores and their hooks. `src/renderer/routes.tsx` — hash routes, one per screen. `src/renderer/features/<area>/` — screens and their hooks. `src/renderer/ui/` — presentational components. `src/renderer/markdown/` — `src/renderer/markdown/SafeMarkdown.tsx`, `src/renderer/markdown/policy.ts`, `src/renderer/markdown/ansi.ts` (the pure parser from one raw log line to text spans tagged with classes from a closed ANSI class set; it emits no HTML). New code goes in one of these; a new top-level folder under `src/renderer` is a decision to state. _(07 §3.1 `renderer/`; `src/renderer/main.tsx`; `src/renderer/studio/studio.ts`; `src/renderer/ui/StartupError.tsx`; `src/renderer/markdown/ansi.ts` header comment)_
- File names follow the always-loaded `CLAUDE.md` naming table; the named-exports rule is the cross-layer document's. _(`.claude/CLAUDE.md` `## File naming conventions`; cross-layer document `## Code shape (every layer)`)_
- **React hooks and React Refresh lint rules run on this layer.** _(07 §4.1 step 2 "ESLint 10 flat config (`recommendedTypeChecked`, react-hooks, react-refresh)")_

## The `StudioApi` seam

The cross-layer document owns "reach the outside world only through `getStudio()`" and the adapter-by-build-mode rule. This layer's side of it:

- **`src/renderer/studio/studio.ts` holds the adapter as a module-level singleton, not a React context**, so stores and query functions outside React reach it the same way components do. _(`src/renderer/studio/studio.ts` header comment; 07 §2 row 20)_
- **`src/renderer/main.tsx` installs the adapter once, before the first render, and wraps every render in `StrictMode`.** It selects the adapter with `import.meta.env.MODE === "browser"` and loads `studio/fixture` through a dynamic `import()`, so the Electron build carries no fixture code. A failure to create the adapter renders `StartupError`. _(`src/renderer/main.tsx` (`createStudio`, `render`) and its comment; 07 §2 row 14)_
- **`src/renderer/studio/ipc.ts` is the only module that reads `window.studio`**; it throws when the preload is missing and never falls back to fixtures. _(`src/renderer/global.d.ts` "Read only by studio/ipc.ts"; `src/renderer/studio/ipc.ts` (`createIpcStudio`))_
- **Browser-mode scenarios live in `src/renderer/studio/fixtures/`, are typed against the contract (`Scenario`, `StudioApi[...]`), and are selected by `?scenario=<name>` in the URL — never from storage**, because the QA agent clears storage between cases. Missing `?scenario=` plays `DEFAULT_SCENARIO`; an unknown name throws listing the known ones; an inherited object key (`toString`) is never a scenario (`Object.hasOwn`). _(`src/renderer/studio/fixture.ts` (`createFixtureStudio`) and its comment; `src/renderer/studio/fixtures/index.ts` (`Scenario`, `DEFAULT_SCENARIO`))_
- **Each fixture adapter hands out its own frozen copy of scenario data** (`Object.freeze({ ...scenario.versions })`), matching the preload's freeze; renderer code never mutates a value it got from `StudioApi`. The wire-surface rule (property names equal the wire names, `readonly`, no renaming) is the cross-layer document's. _(`src/renderer/studio/fixture.ts` (`createFixtureStudio`); `src/renderer/studio/__tests__/fixture.test.ts` "own frozen copy"; cross-layer document `## Cross-layer flow` "Wire surface")_
- A new verb's renderer task is its fixture behaviour in `src/renderer/studio/fixtures/`; the cross-layer document owns the full per-verb set and order. _(cross-layer document `## Cross-layer flow`)_

## State

The cross-layer document owns the source-of-truth rule (main's read-model; pushed data only in Zustand, requested data only in TanStack Query; the one `runDetail` bridge). This layer's consequences, all from 07:

- **Pushed state: the Zustand 5 vanilla board store in `src/renderer/state/` (runs, Issues, connection status), normalised by id, read through per-id selectors.** The listener (`applyRunsEvent` / `applyIssuesEvent`) mirrors in arrival order, and an entity an event does not name keeps its identity. Replacement semantics and the `runDetail` bridge are the cross-layer document's. _(07 §3.1 `state/`, §3.5 table; cross-layer document `## Cross-layer flow`)_
- **Requested state: TanStack Query over `getStudio()` reads, `useMutation` for commands.** The query client in `src/renderer/state/` sets `networkMode: 'always'`, `retry: 1`, `staleTime: 30_000`; a `queryFn` unwraps the `Result` and throws on error; a mutation's `onSuccess` invalidates the detail it affected. _(07 §2 row 11, §3.5 table)_
- **Log tail: one `LogRing` (from `src/shared/domain`) per mounted log tail, dropped on unmount; each subscription starts with an empty ring.** Lines are ingested on arrival and rendered at most once per animation frame through a version counter; the list is virtualised with TanStack Virtual. _(07 §2 rows 6 and 7, §3.5 table)_
- **The ring holds the renderer-side `TailLine` (`{ seq, spans } | { seq, skipped }`), declared in `src/renderer/state/use-log-tail.ts`; each wire `LogLine` is parsed into it with `parseAnsi` at ingest, not at render, so a frame re-renders without re-parsing.** The shared `LogLine` and `LogRing<T>` are unchanged. `LogTail` renders a row's spans as React text nodes, styled only by the span's ANSI classes — never an inline style, a link or HTML. _(`src/renderer/state/use-log-tail.ts` (`TailLine`, `toTailLine`) and its header comment; `src/renderer/features/log-tail/LogTail.tsx` (`LogRow`) and its header comment; 07 §3.5 "ANSI parsed at ingest")_
- The renderer reports visibility to main (`visibilitychange` → `setVisible`); it never polls. _(07 §2 row 5)_

## UI, routing and styling

- **Routing: React Router 8 with hash routing**, routes declared in `src/renderer/routes.tsx`, one route per screen; the hash keeps browser mode's `?scenario=` intact. **The run-detail screen is a lazy chunk** (`lazy` + `Suspense` in `createAppRouter`), so markdown-it and DOMPurify load with it and not with the board; nothing statically imported may import `src/renderer/markdown/` or `RunDetail*`. _(07 §2 row 24, §3.1 `routes.tsx`, §4.1 step 7 "lazy detail chunk"; `src/renderer/routes.tsx` (`createAppRouter`) and its comment)_
- **Styling is Tailwind CSS 4 utility classes in `className`**, with `src/renderer/styles.css` (imported once by `src/renderer/main.tsx`) holding `@import "tailwindcss"`, the root defaults and the ANSI palette — plain `.ansi-*` rules, not utilities, because `src/renderer/markdown/ansi.ts` builds those class names at runtime where Tailwind's scanner cannot see them. No runtime CSS-in-JS: it injects `<style>` tags the production CSP blocks. _(`src/renderer/styles.css` and its ANSI-palette comment; `src/renderer/App.tsx`, `src/renderer/ui/StartupError.tsx` `className`; 07 §2 row 23)_
- **Accessible widgets (listbox, menu, tabs, in-app dialogs, sheets) use Headless UI; icons are lucide-react or inline SVG.** Which confirmations are native instead is the cross-layer document's rule. _(07 §2 rows 23 and 25)_
- Test-locatable elements carry an inline `data-testid` — the cross-layer document owns the rule. _(`src/renderer/App.tsx` `data-testid="versions"`)_

## Security

- `dangerouslySetInnerHTML` is allowed only in `src/renderer/markdown/SafeMarkdown.tsx`, and Trusted Types `createPolicy` only in `src/renderer/markdown/policy.ts`; `innerHTML`, `outerHTML`, `insertAdjacentHTML` and `document.write` are banned everywhere in the layer, by lint and by the Trusted Types CSP at runtime. The cross-layer document owns "HTML only through `SafeMarkdown`". _(07 §3.2 "`dangerouslySetInnerHTML` only in `SafeMarkdown.tsx`"; cross-layer document `## UI conventions every layer meets`)_
- The renderer never writes its own CSP: `src/renderer/index.html` carries none and assigns it to the build; the `CSP` constant lives in `src/main/window/csp.ts`. _(`src/renderer/index.html` comment "The production build adds the Content-Security-Policy meta tag"; 07 §2 row 21)_

## Done

- Tests run in the Vitest `dom` project (jsdom, with `tests/setup-dom.ts`); the cross-layer document owns the runner. Components are tested with Testing Library `render` + `screen`. _(cross-layer document `## Testing bar`; `src/renderer/__tests__/App.test.tsx`)_
- The mocking idiom is the cross-layer document's. This layer's addition: a test of `src/renderer/studio/ipc.ts` sets `window.studio` with a `configurable` `Object.defineProperty` and resets it in `afterEach`. _(cross-layer document `## Testing bar`; `src/renderer/studio/__tests__/ipc.test.ts` (`setPreload`))_
- A renderer test file's path has the form `src/renderer/<path>/__tests__/<name>.test.tsx`; the single-file command is the cross-layer document's. _(cross-layer document `## Testing bar`)_
- The bar is the cross-layer document's: `npm run check`, `npm test` and `npm run format` pass.

## Example — the shape a rule takes here

> `src/renderer/studio/fixture.ts` reads the scenario from `?scenario=` rather than `localStorage`, and throws `Unknown scenario "…". Known scenarios: …` on a name it does not know. A screen that needs new browser-mode data adds a field to the `Scenario` in `src/renderer/studio/fixtures/index.ts`, typed off `StudioApi`, so a contract change breaks the fixture at `tsc -b` instead of silently diverging from Electron.

## Not determined

- Localization, a renderer logger, theming tokens beyond `color-scheme: light dark`, sizing accessors, storage-key constants, and a shared helper that applies `data-testid`: neither the renderer code nor 07 states a rule for any of them. Settled by an owner decision recorded in this file.
- The required set for a new component or screen: whether each `src/renderer/ui/` component and each `src/renderer/features/` screen must ship a `__tests__/` test and a browser-mode scenario is not stated. Settled by an owner decision recorded here.
- Lint details that only root configuration outside this layer's scope shows — which modules may export only components (React Refresh `only-export-components`) and whether test files are exempt: 07 names the plugins but not these settings. Settled by widening this layer's scope to `eslint.config.js`, or by 07 stating them.

_Provenance: existing mode. This pass read every file under `src/renderer`, `README.md`, `research/architecture-research/07-recommendation.md` §1, §2, §3.1, §3.2, §3.5 and §4.1, `.claude/context/conventions.md` and, on the corpus fixes, `.claude/CLAUDE.md`. Rules cite only this scope, those harvested sources, the cross-layer document and the `CLAUDE.md` naming table; root configuration outside the scope supports no rule here. Rules attributed only to 07 (state, routing, log tail, Headless UI, icons) are design decisions carried over. An owner-decision pass on 2026-11-30 dropped the fixture-import conflict after 07 §3.2 was reworded to allow `src/renderer/studio/` to import its own fixtures._
