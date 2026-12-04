import { LiveEventKind } from "../../../shared/domain/enums/live/live-event-kinds";
import { RunPhase } from "../../../shared/domain/enums/runs/run-phases";
import type { Run } from "../../../shared/domain/run";
import {
  FIXTURE_REPO,
  FIXTURE_VERSIONS,
  isoMinutesBefore,
  pullUrl,
} from "./common";
import type { Scenario } from "./index";

const needsInput: Run = {
  repo: FIXTURE_REPO,
  branch: "fixture/needs-input",
  phase: RunPhase.Running,
  updatedAt: isoMinutesBefore(5),
  openQuestions: 0,
  pr: null,
};

const queued: Run = {
  repo: FIXTURE_REPO,
  branch: "fixture/queued",
  phase: RunPhase.Queued,
  updatedAt: isoMinutesBefore(10),
  openQuestions: 0,
  pr: null,
};

const done: Run = {
  repo: FIXTURE_REPO,
  branch: "fixture/done",
  phase: RunPhase.Done,
  updatedAt: isoMinutesBefore(60),
  openQuestions: 0,
  pr: { number: 900, url: pullUrl(900), merged: true },
};

export const parkedRun: Scenario = {
  versions: FIXTURE_VERSIONS,
  runs: {
    snapshot: [needsInput, queued, done],
    events: [
      {
        at: 1000,
        value: {
          kind: LiveEventKind.Upsert,
          item: {
            ...needsInput,
            phase: RunPhase.Parked,
            openQuestions: 2,
            updatedAt: isoMinutesBefore(0),
          },
        },
      },
    ],
  },
  issues: { snapshot: [], events: [] },
  logs: {},
};
