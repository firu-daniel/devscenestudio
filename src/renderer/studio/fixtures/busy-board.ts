import type { LogLine } from "../../../shared/contract/studio-live";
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
import type { Scenario, Timed } from "./index";

const CARD_COUNT = 300;

// Card 0 must stay queued and card 1 running: the one event moves card 0, and card 1 owns the logs.
const PHASE_CYCLE: readonly RunPhase[] = [
  RunPhase.Queued,
  RunPhase.Running,
  RunPhase.Paused,
  RunPhase.Parked,
  RunPhase.ParkLoop,
  RunPhase.Failed,
  RunPhase.Completed,
  RunPhase.Stopped,
  RunPhase.Done,
];

function card(i: number): Run {
  const phase = PHASE_CYCLE[i % PHASE_CYCLE.length]!;
  const parked = phase === RunPhase.Parked || phase === RunPhase.ParkLoop;
  const hasPr = phase === RunPhase.Completed || phase === RunPhase.Done;
  return {
    repo: FIXTURE_REPO,
    branch: `fixture/card-${String(i + 1).padStart(3, "0")}`,
    phase,
    updatedAt: isoMinutesBefore(i + 1),
    openQuestions: parked ? 1 + (i % 3) : 0,
    pr: hasPr
      ? {
          number: 1000 + i,
          url: pullUrl(1000 + i),
          merged: phase === RunPhase.Done,
        }
      : null,
  };
}

const cards: Run[] = [];
for (let i = 0; i < CARD_COUNT; i++) {
  cards.push(card(i));
}
const card0 = cards[0]!;
const loggedBranch = cards[1]!.branch;

const BACKFILL_LINES = 200;
const APPEND_BATCHES = 10;
const APPEND_LINES = 25;
const APPEND_INTERVAL_MS = 500;

function lines(firstSeq: number, count: number): LogLine[] {
  const batch: LogLine[] = [];
  for (let seq = firstSeq; seq < firstSeq + count; seq++) {
    batch.push({ seq, text: `[${loggedBranch}] line ${seq}` });
  }
  return batch;
}

const logBatches: Timed<readonly LogLine[]>[] = [
  { at: 0, value: lines(1, BACKFILL_LINES) },
];
for (let b = 0; b < APPEND_BATCHES; b++) {
  logBatches.push({
    at: (b + 1) * APPEND_INTERVAL_MS,
    value: lines(BACKFILL_LINES + 1 + b * APPEND_LINES, APPEND_LINES),
  });
}

const issues: Issue[] = [
  {
    repo: FIXTURE_REPO,
    number: 101,
    title: "Board columns overflow on narrow windows",
    url: issueUrl(101),
  },
  {
    repo: FIXTURE_REPO,
    number: 102,
    title: "Show open questions on parked cards",
    url: issueUrl(102),
  },
  {
    repo: FIXTURE_REPO,
    number: 103,
    title: "Keep the log tail scrolled to the bottom",
    url: issueUrl(103),
  },
  {
    repo: FIXTURE_REPO,
    number: 104,
    title: "Link merged pull requests from done cards",
    url: issueUrl(104),
  },
];

export const busyBoard: Scenario = {
  versions: FIXTURE_VERSIONS,
  runs: {
    snapshot: cards,
    events: [
      {
        at: 1500,
        value: {
          kind: LiveEventKind.Upsert,
          item: {
            ...card0,
            phase: RunPhase.Running,
            updatedAt: isoMinutesBefore(0),
          },
        },
      },
    ],
  },
  issues: { snapshot: issues, events: [] },
  logs: { [loggedBranch]: logBatches },
};
