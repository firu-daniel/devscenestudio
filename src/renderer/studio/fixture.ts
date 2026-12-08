import type { StudioApi } from "../../shared/contract/studio-api";
import type { LiveEvent, Unsubscribe } from "../../shared/contract/studio-live";
import { LiveEventKind } from "../../shared/domain/enums/live/live-event-kinds";
import { RunDetailErrorCode } from "../../shared/domain/enums/runs/run-detail-error-codes";
import type { Issue, IssueDetail } from "../../shared/domain/issue";
import { err, ok } from "../../shared/domain/result";
import type { Run } from "../../shared/domain/run";
import { DEFAULT_SCENARIO, scenarios } from "./fixtures";
import type { LiveTrack, Timed } from "./fixtures";

// main.tsx reads this through the same dynamic import that loads the adapter, so the Electron
// build stays fixture-free.
export { FIXTURE_REPO } from "./fixtures/common";

// The browser-mode adapter: an in-memory StudioApi playing one scenario. main.tsx loads
// this module with a dynamic import only when MODE === "browser", so the Electron build
// carries no fixture code. The scenario comes from the URL, not storage: the harness QA
// agent clears storage between cases (06 §6). Each subscribe sends the snapshot
// asynchronously, then the timed events through `setTimeout`; `?speed=0` sends every timed
// event at once (07 §4.1 step 4; 06 §6 "Timed events"); unsubscribe clears the timers.
// getRunDetail answers on a later tick, like IPC, from the scenario's snapshot as updated by
// every runs and Issues event this adapter has delivered since, so a delivered upsert wins.
// The linked Issue's body comes from `scenario.issueBodies`, `""` when it has none.

// The fixture marker. scripts/check-fixture-marker.mjs searches build output for this same
// literal: dist/browser must contain it and dist/renderer (Electron) must not (07 §2 row 14,
// §4.2 step 10). Changing the literal means changing that script too. The thrown messages
// below use it so it stays reachable from createFixtureStudio and survives minification.
export const FIXTURE_MARKER = "studio-browser-fixture";

interface Step<T> {
  readonly delay: number;
  readonly value: T;
}

// A fresh deep-frozen copy per delivery, as IPC's structured clone plus the preload's freeze give.
function freezeCopy<T>(value: T): T {
  if (Array.isArray(value)) {
    return Object.freeze(value.map((v: unknown) => freezeCopy(v))) as T;
  }
  if (value !== null && typeof value === "object") {
    const copy: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value)) {
      copy[key] = freezeCopy(v);
    }
    return Object.freeze(copy) as T;
  }
  return value;
}

// Equal delays fire in scheduling order, so a step scheduled first at delay 0 always arrives first.
function play<T>(
  steps: readonly Step<T>[],
  cb: (value: T) => void,
): Unsubscribe {
  const timers = steps.map((step) =>
    setTimeout(() => cb(freezeCopy(step.value)), step.delay),
  );
  return () => {
    for (const timer of timers) {
      clearTimeout(timer);
    }
  };
}

// Applies each delivered event to `state` before handing it on, so state tracks what subscribers saw.
function tracking<T, Id>(
  state: Map<Id, T>,
  idOf: (item: T) => Id,
  cb: (event: LiveEvent<T, Id>) => void,
): (event: LiveEvent<T, Id>) => void {
  return (event) => {
    switch (event.kind) {
      case LiveEventKind.Snapshot:
        state.clear();
        for (const item of event.items) state.set(idOf(item), item);
        break;
      case LiveEventKind.Upsert:
        state.set(idOf(event.item), event.item);
        break;
      case LiveEventKind.Remove:
        state.delete(event.id);
        break;
      case LiveEventKind.Status:
        break;
    }
    cb(event);
  };
}

function parseSpeedZero(params: URLSearchParams): boolean {
  const speed = params.get("speed");
  if (speed === null) {
    return false;
  }
  if (speed === "0") {
    return true;
  }
  throw new Error(
    `${FIXTURE_MARKER}: Unsupported speed "${speed}". Use ?speed=0, or omit it for real time.`,
  );
}

export function createFixtureStudio(search: string): StudioApi {
  const params = new URLSearchParams(search);
  const name = params.get("scenario") ?? DEFAULT_SCENARIO;
  if (!Object.hasOwn(scenarios, name)) {
    const known = Object.keys(scenarios).join(", ");
    throw new Error(
      `${FIXTURE_MARKER}: Unknown scenario "${name}". Known scenarios: ${known}.`,
    );
  }
  const scenario = scenarios[name]!;
  const speedZero = parseSpeedZero(params);

  const timedSteps = <T>(timeline: readonly Timed<T>[]): Step<T>[] =>
    timeline.map((t) => ({ delay: speedZero ? 0 : t.at, value: t.value }));

  const trackSteps = <T, Id>(
    track: LiveTrack<LiveEvent<T, Id>>,
  ): Step<LiveEvent<T, Id>>[] => [
    {
      delay: 0,
      value: { kind: LiveEventKind.Snapshot, items: track.snapshot },
    },
    ...timedSteps<LiveEvent<T, Id>>(track.events),
  ];

  const runId = (run: Run) => run.branch;
  const issueId = (issue: Issue) => issue.number;
  const runs = new Map<string, Run>(
    scenario.runs.snapshot.map((r) => [runId(r), r]),
  );
  const issues = new Map<number, Issue>(
    scenario.issues.snapshot.map((i) => [issueId(i), i]),
  );

  const issueDetail = (n: number | null): IssueDetail | null => {
    const issue = n === null ? undefined : issues.get(n);
    if (issue === undefined) return null;
    const body = Object.hasOwn(scenario.issueBodies, issue.number)
      ? scenario.issueBodies[issue.number]!
      : "";
    return { ...issue, body };
  };

  return {
    versions: Object.freeze({ ...scenario.versions }),
    onRunsUpdated: (repo, cb) =>
      play(trackSteps(scenario.runs), tracking(runs, runId, cb)),
    onIssuesUpdated: (repo, cb) =>
      play(trackSteps(scenario.issues), tracking(issues, issueId, cb)),
    onLogLines: (repo, branch, cb) =>
      Object.hasOwn(scenario.logs, branch)
        ? play(timedSteps(scenario.logs[branch]!), cb)
        : () => {},
    setVisible: () => {},
    getRunDetail: (repo, branch) =>
      new Promise((resolve) => {
        setTimeout(() => {
          const run = runs.get(branch);
          resolve(
            freezeCopy(
              run === undefined
                ? err({
                    code: RunDetailErrorCode.NotFound,
                    message: `No run on branch "${branch}" in scenario "${name}".`,
                  })
                : ok({ run, issue: issueDetail(run.issue) }),
            ),
          );
        }, 0);
      }),
  };
}
