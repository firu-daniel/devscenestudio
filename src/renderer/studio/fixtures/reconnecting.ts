import { ConnectionState } from "../../../shared/domain/enums/live/connection-states";
import { LiveEventKind } from "../../../shared/domain/enums/live/live-event-kinds";
import { LiveSource } from "../../../shared/domain/enums/live/live-sources";
import { RunPhase } from "../../../shared/domain/enums/runs/run-phases";
import type { Run } from "../../../shared/domain/run";
import {
  FIXTURE_REPO,
  FIXTURE_VERSIONS,
  isoMinutesBefore,
  pullUrl,
} from "./common";
import type { Scenario } from "./index";

const runs: Run[] = [
  {
    repo: FIXTURE_REPO,
    branch: "fixture/waiting",
    phase: RunPhase.Queued,
    updatedAt: isoMinutesBefore(15),
    openQuestions: 0,
    pr: null,
    issue: null,
  },
  {
    repo: FIXTURE_REPO,
    branch: "fixture/in-flight",
    phase: RunPhase.Running,
    updatedAt: isoMinutesBefore(3),
    openQuestions: 0,
    pr: null,
    issue: null,
  },
  {
    repo: FIXTURE_REPO,
    branch: "fixture/finished",
    phase: RunPhase.Completed,
    updatedAt: isoMinutesBefore(45),
    openQuestions: 0,
    pr: { number: 950, url: pullUrl(950), merged: false },
    issue: null,
  },
];

export const reconnecting: Scenario = {
  versions: FIXTURE_VERSIONS,
  runs: {
    snapshot: runs,
    events: [
      {
        at: 500,
        value: {
          kind: LiveEventKind.Status,
          source: LiveSource.Watch,
          state: ConnectionState.Live,
          since: isoMinutesBefore(2),
        },
      },
      {
        at: 2000,
        value: {
          kind: LiveEventKind.Status,
          source: LiveSource.Watch,
          state: ConnectionState.Reconnecting,
          since: isoMinutesBefore(1),
        },
      },
      {
        at: 4000,
        value: {
          kind: LiveEventKind.Status,
          source: LiveSource.Watch,
          state: ConnectionState.Live,
          since: isoMinutesBefore(0),
        },
      },
    ],
  },
  issues: { snapshot: [], events: [] },
  logs: {},
  issueBodies: {},
};
