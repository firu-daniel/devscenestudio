# The `shared` layer

> **Read this when:** the change you are implementing or reviewing lands in `src/shared` — a domain type or pure function under `src/shared/domain/`, or the IPC contract under `src/shared/contract/`. **Skip when:** it lands in `src/main`, `src/preload`, `src/renderer` or `tests`; the rules spanning every layer live in `.claude/context/conventions.md`, which this document assumes has been read.

**Purpose.** The rules the `shared` layer's implementer and its reviewer both read before they start.

## What this layer is, and is not

- **Pure TypeScript that every process imports.** `domain/` holds types and pure functions; `contract/` holds the IPC contract (`StudioApi` and its wire types). _(`src/shared/tsconfig.json` header comment; `src/shared/contract/studio-api.ts` (`StudioApi`); `src/shared/domain/versions.ts` (`describeVersions`); 07 §3.1 `shared/`)_
- **No DOM, Node, Electron or React, enforced by the compiler.** The project compiles with `lib: ["ES2024"]` and `types: []`, so `document`, `window`, `process`, `console`, timers and `structuredClone` are compile errors here. Code that needs any of them belongs to `main` or `renderer`. _(`src/shared/tsconfig.json` (`lib`, `types`) and its header comment "fail to compile")_
- **Logging, navigation, UI components and state are outside this layer.** Their owners are `.claude/context/main.md` (`## Layout and composition root`) and `.claude/context/renderer.md` (`## State`, `## UI, routing and styling`). _(07 §3.1 folder tree — design decision carried over)_
- **Domain types are not wire-mapping code.** Raw harness and `gh` JSON is mapped to domain types inside main's adapters, never here; generated harness types live in `src/main/adapters/harness/schema/`. _(07 §2 rows 2 and 6 / §1 Q6 "remappers"; owner rule in `.claude/context/conventions.md` `## Cross-layer flow`)_
- **Branded types (`Confirmed`, `TrustedRepo`, `BranchName`, `FreeText`) are declared in `shared/domain` and minted only in main.** _(07 §3.4 "Branded types" — design decision carried over)_
- **`Result` for expected failures is a `shared/domain` type** (`src/shared/domain/result.ts`), hand-written, no library. _(07 §3.4 "Result" — design decision carried over; the cross-layer rule is owned by `.claude/context/conventions.md`)_

## Dependencies

- **`shared` imports no other layer**; `main`, `preload` and `renderer` may import it. Owned by `.claude/context/conventions.md` `## Dependency direction`. _(`src/shared/tsconfig.json` carries no `references`)_
- **`shared/domain` imports nothing outside `shared/domain`. `shared/contract` imports only `shared/domain`** — and `typebox`, in `src/shared/contract/schemas.ts` alone. Both are lint errors when broken. _(07 §3.2 "`shared/domain` imports nothing; `shared/contract` imports only domain and `typebox`"; `src/shared/contract/studio-api.ts` `import type { RuntimeVersions } from "../domain/versions"`; `src/shared/domain/versions.ts` carries no import)_
- **A contract type may reference domain types directly.** _(`src/shared/contract/studio-api.ts` (`StudioApi.versions: RuntimeVersions`))_
- Which processes may use `schemas.ts` at runtime is owned by `.claude/context/conventions.md` `## Cross-layer flow` ("Shared constants are owned by `shared/contract`").

## Wire surface and shared constants

- **A contract property name is the name that crosses IPC — no renaming layer.** Renaming one is a wire change touching every implementer of `StudioApi`. Owned by `.claude/context/conventions.md` `## Cross-layer flow` ("Wire surface"). _(`src/shared/contract/studio-api.ts` (`StudioApi`))_
- **Every property of a domain interface is `readonly`**, as contract properties are; the contract and DTO rules are owned by `.claude/context/conventions.md` `## Cross-layer flow` ("Wire surface"). _(`src/shared/domain/versions.ts` (`RuntimeVersions`) `readonly electron`)_
- **Push-event types (`LiveEvent`, `LogLine`) are declared in `src/shared/contract/studio-live.ts`.** The other shared constant owners are named in `.claude/context/conventions.md` `## Cross-layer flow`. _(07 §3.1 `contract/` — design decision carried over)_
- **Live state:** main's read-model is the source of truth and the renderer mirrors it; this layer declares the event shapes that carry it and holds no state. Owned by `.claude/context/conventions.md` `## Cross-layer flow`. _(07 §3.5 — design decision carried over)_

## Adding a verb

- **A new verb's type on `StudioApi`, its channel and its schema are declared in `src/shared/contract/`**; the required set is owned by `.claude/context/conventions.md` `## Cross-layer flow`. _(07 §3.1 `contract/`)_
- **The `shared` task's reviewer checks the contract change, not the red implementers.** Creation order and the accepted red typecheck are owned by `.claude/context/conventions.md` `## Cross-layer flow` ("Creation order for a new verb"). _(07 §3.3)_

## Naming and file layout

- File naming is owned by the `.claude/CLAUDE.md` "File naming conventions" table.
- **`.ts` only**; `src/shared/tsconfig.json` includes `**/*.ts`. _(`src/shared/tsconfig.json` (`include`))_
- **A unit test lives in a `__tests__/` folder beside the module, named `<module>.test.ts`**, and imports the module by relative path. Owned by `.claude/context/conventions.md` `## Testing bar`. _(`src/shared/domain/__tests__/versions.test.ts` `from "../versions"`)_
- Named exports, `import type` for type-only imports, extensionless relative imports, no enums or namespaces, no barrel files — owned by `.claude/context/conventions.md` `## Code shape (every layer)` and `## Where new code goes`. _(`src/shared/contract/studio-api.ts` `import type`)_
- Build output is declarations only, into the ignored `.tsbuild/shared` cache. _(`src/shared/tsconfig.json` (`emitDeclarationOnly`, `outDir`) and its header comment)_

## Done

- **Tests:** a domain function is tested by calling it with literal inputs and asserting the returned value — no mocks, no fakes, no module state. These tests run in Vitest's `node` project. _(`src/shared/domain/__tests__/versions.test.ts` `import { describe, expect, it } from "vitest"`; project split owned by `.claude/context/conventions.md` `## Testing bar`)_
- **One test file on its own:** the command is owned by `.claude/context/conventions.md` `## Testing bar` ("One test file on its own"); for this layer the path takes the form `src/shared/domain/__tests__/versions.test.ts`.
- **Gate:** `npm run check`, `npm test` and `npm run format` pass — owned by `.claude/context/conventions.md` `## Testing bar`.
- **Review bar:** no import outside the permitted set above, no runtime global beyond ES2024, every interface property `readonly`, a contract change matched by the verb's follow-up tasks rather than by edits outside this layer.
- **Commit messages** follow `.claude/context/conventions.md` `## Commit-message policy`.

## Example — the shape a rule takes here

> `src/shared/contract/studio-api.ts` declares `StudioApi` with a `readonly versions: RuntimeVersions` property and imports that type with `import type … from "../domain/versions"`. The contract reaches into `domain/` and nowhere else, and `RuntimeVersions` itself imports nothing. A contract file that imported `electron` to type an IPC event, or a domain function that called `console.log`, would fail `tsc -b` here before any reviewer saw it.

## Not determined

- No in-tree source or 07 states these, so each waits on an owner decision recorded here: where localization, theming and sizing accessors live; whether a test-id helper exists and where; where storage access and storage-key constants live (07 §3.1 names no owner file for any of them); and whether every new `shared/domain` module must ship a `__tests__/` test (07 §2 row 10 settles placement, not obligation).
- `src/shared/domain/versions.ts` (`RuntimeVersions`) carries the comment "Day 1 replaces this hello-world surface with StudioApi", while `src/shared/contract/studio-api.ts` (`StudioApi`) already exposes `versions: RuntimeVersions`. Whether `RuntimeVersions` stays on the contract or is retired is not stated. Settled by the owner updating or removing the comment.

_Provenance: existing mode. Written from nothing (no skeleton was on disk), then revised once on the reviewer's findings and once on three corpus findings (C3) removing rules restated from `.claude/context/conventions.md`, `.claude/context/renderer.md`, `.claude/context/main.md` and `.claude/CLAUDE.md`, and once more on three corpus findings (C3) reducing the verb-typecheck, `schemas.ts` runtime-use and Vitest-import rules to citations of `.claude/context/conventions.md`. Read every file under `src/shared` (`tsconfig.json`, `contract/studio-api.ts`, `domain/versions.ts`, `domain/__tests__/versions.test.ts`), `README.md`, `research/architecture-research/07-recommendation.md` (§1, §2, §3.1–§3.4), and `.claude/context/conventions.md` as vocabulary anchor; a scratch `tsc` probe under the layer's `lib`/`types` settings confirmed which globals fail to compile. Rules attributed to 07 are design decisions carried over; the code neither confirms nor contradicts them._
