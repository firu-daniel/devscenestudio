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

// Cards are runs plus open Issues no run was started from.
const CARD_COUNT = 300;
const OPEN_ISSUE_COUNT = 40;
const RUN_COUNT = CARD_COUNT - OPEN_ISSUE_COUNT;

// Runs with `i % LINK_EVERY === 1` link an Issue in the snapshot; card 1 is one of them.
const LINK_EVERY = 10;
const LINKED_ISSUE_BASE = 200;
// Linked to an Issue absent from the snapshot: a closed one.
const CLOSED_LINK_CARD = 5;
const CLOSED_ISSUE = 90;

function linkedIssue(i: number): number | null {
  if (i % LINK_EVERY === 1) return LINKED_ISSUE_BASE + i;
  if (i === CLOSED_LINK_CARD) return CLOSED_ISSUE;
  return null;
}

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
    issue: linkedIssue(i),
  };
}

const cards: Run[] = [];
for (let i = 0; i < RUN_COUNT; i++) {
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
    // Every fifth line is green SGR, so the followed tail always shows coloured rows.
    const text = `[${loggedBranch}] line ${seq}`;
    batch.push({
      seq,
      text: seq % 5 === 0 ? `\u001b[32m${text}\u001b[0m` : text,
    });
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
for (let n = 105; issues.length < OPEN_ISSUE_COUNT; n++) {
  issues.push({
    repo: FIXTURE_REPO,
    number: n,
    title: `Open fixture Issue ${n}`,
    url: issueUrl(n),
  });
}
for (const run of cards) {
  if (run.issue === null || run.issue === CLOSED_ISSUE) continue;
  issues.push({
    repo: FIXTURE_REPO,
    number: run.issue,
    title: `Fixture Issue ${run.issue}, started as ${run.branch}`,
    url: issueUrl(run.issue),
  });
}

// The logged run's Issue body must carry a `strong`, an `https:` link and inline `code`:
// tests/e2e/browser/screens.spec.ts asserts all three.
function issueBody(n: number): string {
  return [
    `## Fixture Issue ${n}`,
    "",
    "- **Reproduce** on the fixture board",
    "- Check the `log tail` follows new lines",
    "",
    `Tracked at [Issue ${n}](${issueUrl(n)}).`,
  ].join("\n");
}

const issueBodies: Record<number, string> = {};
for (const issue of issues) {
  issueBodies[issue.number] = issueBody(issue.number);
}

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
  issueBodies,
};
