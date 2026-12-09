import type { LogLine } from "../../../shared/contract/studio-live";
import { RunPhase } from "../../../shared/domain/enums/runs/run-phases";
import type { Issue } from "../../../shared/domain/issue";
import type { Run } from "../../../shared/domain/run";
import {
  FIXTURE_REPO,
  FIXTURE_VERSIONS,
  isoMinutesBefore,
  issueUrl,
} from "./common";
import type { Scenario, Timed } from "./index";
import { XSS_CONTROLS, XSS_CORPUS, xssCorpusBranch } from "./xss-corpus-rows";

// The 05 §7 corpus scenario, played by tests/e2e/browser/xss-corpus.spec.ts: one run per corpus
// row and control, whose payload is both its linked Issue's body and its one log line, so every
// payload crosses both sinks.

const ISSUE_BASE = 5000;

const runs: Run[] = [];
const issues: Issue[] = [];
const issueBodies: Record<number, string> = {};
const logs: Record<string, readonly Timed<readonly LogLine[]>[]> = {};

[...XSS_CORPUS, ...XSS_CONTROLS].forEach((row, i) => {
  const branch = xssCorpusBranch(row.id);
  const number = ISSUE_BASE + i;
  runs.push({
    repo: FIXTURE_REPO,
    branch,
    phase: RunPhase.Running,
    updatedAt: isoMinutesBefore(i + 1),
    openQuestions: 0,
    pr: null,
    issue: number,
  });
  issues.push({
    repo: FIXTURE_REPO,
    number,
    title: `XSS corpus ${row.id} (${row.family})`,
    url: issueUrl(number),
  });
  issueBodies[number] = row.payload;
  logs[branch] = [{ at: 0, value: [{ seq: 1, text: row.payload }] }];
});

export const xssCorpus: Scenario = {
  versions: FIXTURE_VERSIONS,
  runs: { snapshot: runs, events: [] },
  issues: { snapshot: issues, events: [] },
  logs,
  issueBodies,
};
