import type { StudioApi } from "../../shared/contract/studio-api";
import type { LiveEvent, Unsubscribe } from "../../shared/contract/studio-live";
import { LiveEventKind } from "../../shared/domain/enums/live/live-event-kinds";
import { DEFAULT_SCENARIO, scenarios } from "./fixtures";
import type { LiveTrack, Timed } from "./fixtures";

// The browser-mode adapter: an in-memory StudioApi playing one scenario. main.tsx loads
// this module with a dynamic import only when MODE === "browser", so the Electron build
// carries no fixture code. The scenario comes from the URL, not storage: the harness QA
// agent clears storage between cases (06 §6). Each subscribe sends the snapshot
// asynchronously, then the timed events through `setTimeout`; `?speed=0` sends every timed
// event at once (07 §4.1 step 4; 06 §6 "Timed events"); unsubscribe clears the timers.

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

  return {
    versions: Object.freeze({ ...scenario.versions }),
    onRunsUpdated: (repo, cb) => play(trackSteps(scenario.runs), cb),
    onIssuesUpdated: (repo, cb) => play(trackSteps(scenario.issues), cb),
    onLogLines: (repo, branch, cb) =>
      Object.hasOwn(scenario.logs, branch)
        ? play(timedSteps(scenario.logs[branch]!), cb)
        : () => {},
    setVisible: () => {},
  };
}
