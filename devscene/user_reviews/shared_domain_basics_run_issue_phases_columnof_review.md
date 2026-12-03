## Review by @firu-daniel

(The review carries no summary.)

Requested changes on pull request #21 (https://github.com/firu-daniel/devscenestudio/pull/21#pullrequestreview-6172852301) at 2026-12-03T15:34:47Z.

## Inline comments

### `src/shared/domain/run.ts`, line 12

Made on commit `801999a10f98f0495754b5340e665afe0a8ec806`.
By @firu-daniel: https://github.com/firu-daniel/devscenestudio/pull/21#discussion_r4787011125

enumerations should reside inside enums. enums should be hosted by the appropriate layer - in this case, this enum should be inside the `domain` layer, inside en `enums` folder containing `feature` folders ideally. E.g. domain/enums/runs/runPhases.ts.

```diff
@@ -0,0 +1,60 @@
+// A run's phase and the board column it lands in (07 §3.1 `domain/`;
+// research/architecture-research/02-layered-architecture.md §2 "Domain" `columnOf`).
+// Phase literals and their columns are copied from research/product-startup-research/05-harness-integration.md
+// "Status → board column", which the harness owns; `park_loop` is the harness's spelling.
+//
+// `Run` and `Issue` are also the IPC-facing shape: main's adapters remap harness and `gh` JSON into
+// them (07 §1 Q6 "remappers"), so there is no separate `RunView`/`IssueView`.
+// research/architecture-research/03-reactive-data-flow.md §7's `provenance` and `conflict` fields
+// are the trigger for a contract `RunView`.
+import type { RepoId } from "./repo";
+
+export const RUN_PHASES = [
```

### `src/shared/domain/run.ts`, line 25

Made on commit `801999a10f98f0495754b5340e665afe0a8ec806`.
By @firu-daniel: https://github.com/firu-daniel/devscenestudio/pull/21#discussion_r4787034348

enum here as well. And I expect this one to be used from outside this class in the future.

```diff
@@ -0,0 +1,60 @@
+// A run's phase and the board column it lands in (07 §3.1 `domain/`;
+// research/architecture-research/02-layered-architecture.md §2 "Domain" `columnOf`).
+// Phase literals and their columns are copied from research/product-startup-research/05-harness-integration.md
+// "Status → board column", which the harness owns; `park_loop` is the harness's spelling.
+//
+// `Run` and `Issue` are also the IPC-facing shape: main's adapters remap harness and `gh` JSON into
+// them (07 §1 Q6 "remappers"), so there is no separate `RunView`/`IssueView`.
+// research/architecture-research/03-reactive-data-flow.md §7's `provenance` and `conflict` fields
+// are the trigger for a contract `RunView`.
+import type { RepoId } from "./repo";
+
+export const RUN_PHASES = [
+  "queued",
+  "running",
+  "paused",
+  "parked",
+  "park_loop",
+  "failed",
+  "completed",
+  "stopped",
+  "done",
+] as const;
+export type RunPhase = (typeof RUN_PHASES)[number];
+
+export const BOARD_COLUMNS = ["todo", "inProgress", "done"] as const;
```

### `src/shared/domain/run.ts`, line 45

Made on commit `801999a10f98f0495754b5340e665afe0a8ec806`.
By @firu-daniel: https://github.com/firu-daniel/devscenestudio/pull/21#discussion_r4787113716

I think this logic should actually be part of a remapper class. I am expecting the conventions docs ask for this. If the build will fail because the remapper will have no caller, leave a todo here to move it to a remapper.

```diff
@@ -0,0 +1,60 @@
+// A run's phase and the board column it lands in (07 §3.1 `domain/`;
+// research/architecture-research/02-layered-architecture.md §2 "Domain" `columnOf`).
+// Phase literals and their columns are copied from research/product-startup-research/05-harness-integration.md
+// "Status → board column", which the harness owns; `park_loop` is the harness's spelling.
+//
+// `Run` and `Issue` are also the IPC-facing shape: main's adapters remap harness and `gh` JSON into
+// them (07 §1 Q6 "remappers"), so there is no separate `RunView`/`IssueView`.
+// research/architecture-research/03-reactive-data-flow.md §7's `provenance` and `conflict` fields
+// are the trigger for a contract `RunView`.
+import type { RepoId } from "./repo";
+
+export const RUN_PHASES = [
+  "queued",
+  "running",
+  "paused",
+  "parked",
+  "park_loop",
+  "failed",
+  "completed",
+  "stopped",
+  "done",
+] as const;
+export type RunPhase = (typeof RUN_PHASES)[number];
+
+export const BOARD_COLUMNS = ["todo", "inProgress", "done"] as const;
+export type BoardColumn = (typeof BOARD_COLUMNS)[number];
+
+export interface RunPullRequest {
+  readonly number: number;
+  readonly url: string;
+  readonly merged: boolean;
+}
+
+export interface Run {
+  readonly repo: RepoId;
+  readonly branch: string;
+  readonly phase: RunPhase;
+  // ISO-8601 with an offset.
+  readonly updatedAt: string;
+  readonly openQuestions: number;
+  readonly pr: RunPullRequest | null;
+}
+
+// No `default`: a phase added without a column fails `tsc -b` and `switch-exhaustiveness-check`.
+export function columnOf(run: Pick<Run, "phase">): BoardColumn {
```

<!-- devscene round collected_at=2026-12-03T15:35:02Z reviews=6172852301 comments=4787011125,4787034348,4787113716 -->
