### 1. The `run.ts` header cites "02 §2" and "03 §7" without saying which research folder they are in

**File:** `src/shared/domain/run.ts` (file header comment) — "02 §2 \"Domain\" `columnOf`" and "03 §7's `provenance`"

The header comment cites two research records by number alone: `02 §2 "Domain"` and `03 §7`. The project's shorthand defines only **07** (`.claude/context/conventions.md` → `## Stack and vocabulary`: "**07** means `research/architecture-research/07-recommendation.md`"). There are two research folders, and each holds a `02-` and a `03-` file: `research/architecture-research/02-layered-architecture.md` and `research/product-startup-research/02-performance.md`, plus `research/architecture-research/03-reactive-data-flow.md` and `research/product-startup-research/03-native-vs-cross-effort.md`. The comment itself shows the problem, because it spells out the full path for the 05 record (`research/product-startup-research/05-harness-integration.md`) and gives none for 02 and 03. So a reader opening `research/product-startup-research/02-performance.md` §2 ("Benchmarks found and how far to trust them") finds nothing about `columnOf`. The intended targets do exist: `research/architecture-research/02-layered-architecture.md` §2 "Hexagonal across the process boundary" has the "**Domain**" bullet naming `columnOf(run)`, and `research/architecture-research/03-reactive-data-flow.md` §7 has `type RunView = RunSummary & { provenance?…; conflict?… }`.

**Fix:** in the header comment of `src/shared/domain/run.ts`, give the folder for both citations. Leave every other line as it is:

```ts
// A run's phase and the board column it lands in (07 §3.1 `domain/`;
// research/architecture-research/02-layered-architecture.md §2 "Domain" `columnOf`).
```

and

```ts
// them (07 §1 Q6 "remappers"), so there is no separate `RunView`/`IssueView`.
// research/architecture-research/03-reactive-data-flow.md §7's `provenance` and `conflict` fields
// are the trigger for a contract `RunView`.
```

This changes comments only, so no test file is affected and the fix runs no test.
