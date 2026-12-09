import { LiveEventKind } from "../../../shared/domain/enums/live/live-event-kinds";
import { RunPhase } from "../../../shared/domain/enums/runs/run-phases";
import type { Issue } from "../../../shared/domain/issue";
import type { Run } from "../../../shared/domain/run";
import {
  FIXTURE_REPO,
  FIXTURE_VERSIONS,
  isoMinutesBefore,
  issueUrl,
  pullUrl,
} from "./common";
import type { Scenario } from "./index";

const NEEDS_INPUT_ISSUE = 310;

const needsInputIssue: Issue = {
  repo: FIXTURE_REPO,
  number: NEEDS_INPUT_ISSUE,
  title: "Ask before overwriting an edited plan",
  url: issueUrl(NEEDS_INPUT_ISSUE),
};

const needsInput: Run = {
  repo: FIXTURE_REPO,
  branch: "fixture/needs-input",
  phase: RunPhase.Running,
  updatedAt: isoMinutesBefore(5),
  openQuestions: 0,
  pr: null,
  issue: NEEDS_INPUT_ISSUE,
};

const queued: Run = {
  repo: FIXTURE_REPO,
  branch: "fixture/queued",
  phase: RunPhase.Queued,
  updatedAt: isoMinutesBefore(10),
  openQuestions: 0,
  pr: null,
  issue: null,
};

const done: Run = {
  repo: FIXTURE_REPO,
  branch: "fixture/done",
  phase: RunPhase.Done,
  updatedAt: isoMinutesBefore(60),
  openQuestions: 0,
  pr: { number: 900, url: pullUrl(900), merged: true },
  issue: null,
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
  issues: { snapshot: [needsInputIssue], events: [] },
  logs: {},
  issueBodies: {
    [NEEDS_INPUT_ISSUE]: [
      "Overwriting a plan the user has edited loses their changes, so the run should stop and ask.",
      "",
      "- Detect an edited plan before writing",
      "- Park the run with one open question",
      "",
      `See the [discussion](${issueUrl(NEEDS_INPUT_ISSUE)}).`,
    ].join("\n"),
  },
};
