import { describe, expect, it } from "vitest";
import type { RunsEvent } from "../../../../shared/contract/studio-live";
import { ConnectionState } from "../../../../shared/domain/enums/live/connection-states";
import { LiveEventKind } from "../../../../shared/domain/enums/live/live-event-kinds";
import {
  issueItemId,
  parseBoardItemId,
  placeBoardItems,
} from "../../../../shared/domain/board";
import { BoardItemKind } from "../../../../shared/domain/enums/board/board-item-kinds";
import { BoardColumn } from "../../../../shared/domain/enums/runs/board-columns";
import { RunPhase } from "../../../../shared/domain/enums/runs/run-phases";
import type { Run } from "../../../../shared/domain/run";
import { columnOf } from "../../../../shared/domain/run";
import { FIXTURE_REPO } from "../common";
import type { Scenario, Timed } from "../index";
import { DEFAULT_SCENARIO, scenarios } from "../index";
import { XSS_CONTROLS, XSS_CORPUS, xssCorpusBranch } from "../xss-corpus-rows";

type Upsert = Extract<
  RunsEvent,
  { readonly kind: typeof LiveEventKind.Upsert }
>;

function scenario(name: string): Scenario {
  const found = scenarios[name];
  if (found === undefined) throw new Error(`No scenario "${name}"`);
  return found;
}

function upserts(s: Scenario): Upsert[] {
  const found: Upsert[] = [];
  for (const { value } of s.runs.events) {
    if (value.kind === LiveEventKind.Upsert) found.push(value);
  }
  return found;
}

function snapshotRun(s: Scenario, branch: string): Run {
  const run = s.runs.snapshot.find((r) => r.branch === branch);
  if (run === undefined) throw new Error(`No snapshot run "${branch}"`);
  return run;
}

function expectTimeline(events: readonly Timed<{ readonly kind: string }>[]) {
  let previous = 0;
  for (const event of events) {
    expect(event.at).toBeGreaterThanOrEqual(previous);
    expect(event.value.kind).not.toBe(LiveEventKind.Snapshot);
    previous = event.at;
  }
}

describe("scenario registry", () => {
  it("lists the five scenarios in order and defaults to busyBoard", () => {
    expect(Object.keys(scenarios)).toEqual([
      "busyBoard",
      "empty",
      "parkedRun",
      "reconnecting",
      "xssCorpus",
    ]);
    expect(DEFAULT_SCENARIO).toBe("busyBoard");
  });
});

describe.each(Object.keys(scenarios))("scenario %s", (name) => {
  const s = scenario(name);

  it("plays both tracks in non-decreasing time and never as a snapshot", () => {
    expectTimeline(s.runs.events);
    expectTimeline(s.issues.events);
  });

  it("keys logs by its own runs, within the 500-line cap, with increasing seq", () => {
    const branches = new Set(s.runs.snapshot.map((r) => r.branch));
    for (const [branch, batches] of Object.entries(s.logs)) {
      expect(branches.has(branch)).toBe(true);
      let previousSeq = 0;
      let previousAt = 0;
      for (const batch of batches) {
        expect(batch.at).toBeGreaterThanOrEqual(previousAt);
        previousAt = batch.at;
        expect(batch.value.length).toBeLessThanOrEqual(500);
        for (const line of batch.value) {
          expect(line.seq).toBeGreaterThan(previousSeq);
          previousSeq = line.seq;
        }
      }
    }
  });

  it("has unique run branches, all on the fixture repo", () => {
    const branches = s.runs.snapshot.map((r) => r.branch);
    expect(new Set(branches).size).toBe(branches.length);
    for (const run of s.runs.snapshot) expect(run.repo).toBe(FIXTURE_REPO);
    for (const issue of s.issues.snapshot) {
      expect(issue.repo).toBe(FIXTURE_REPO);
    }
  });

  it("keys issueBodies by the numbers of its own snapshot Issues", () => {
    const numbers = new Set(s.issues.snapshot.map((i) => String(i.number)));
    for (const key of Object.keys(s.issueBodies)) {
      expect(numbers.has(key)).toBe(true);
    }
  });
});

describe("busyBoard", () => {
  const s = scenario("busyBoard");

  it("holds 300 cards filling every board column", () => {
    const placed = placeBoardItems(s.runs.snapshot, s.issues.snapshot);
    let total = 0;
    for (const column of Object.values(BoardColumn)) {
      expect(placed[column].length).toBeGreaterThan(0);
      total += placed[column].length;
    }
    expect(total).toBe(300);
  });

  it("holds 30 to 50 Issue cards and runs linked to snapshot Issues", () => {
    const placed = placeBoardItems(s.runs.snapshot, s.issues.snapshot);
    const issueCards = Object.values(placed)
      .flat()
      .filter((id) => parseBoardItemId(id).kind === BoardItemKind.Issue);
    expect(issueCards.length).toBeGreaterThanOrEqual(30);
    expect(issueCards.length).toBeLessThanOrEqual(50);

    const snapshotNumbers = new Set(s.issues.snapshot.map((i) => i.number));
    const linked = new Set<number>();
    for (const run of s.runs.snapshot) {
      if (run.issue !== null) linked.add(run.issue);
    }
    expect([...linked].some((n) => snapshotNumbers.has(n))).toBe(true);
    for (const n of linked) {
      expect(issueCards).not.toContain(issueItemId(n));
    }
  });

  it("moves exactly one snapshot run to another column", () => {
    const moves = upserts(s);
    expect(moves).toHaveLength(1);
    const [move] = moves;
    const before = snapshotRun(s, move!.item.branch);
    expect(columnOf(move!.item)).not.toBe(columnOf(before));
  });

  it("tails the logs of one running run", () => {
    const keys = Object.keys(s.logs);
    expect(keys).toHaveLength(1);
    expect(snapshotRun(s, keys[0]!).phase).toBe(RunPhase.Running);
  });

  it("has issues with unique numbers", () => {
    const numbers = s.issues.snapshot.map((i) => i.number);
    expect(numbers.length).toBeGreaterThan(0);
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  it("gives every snapshot Issue a body", () => {
    for (const issue of s.issues.snapshot) {
      expect(Object.hasOwn(s.issueBodies, issue.number)).toBe(true);
      expect(s.issueBodies[issue.number]).not.toBe("");
    }
  });

  it("logs some lines in green SGR", () => {
    const texts = Object.values(s.logs).flatMap((batches) =>
      batches.flatMap((batch) =>
        batch.value.flatMap((line) => ("text" in line ? [line.text] : [])),
      ),
    );
    expect(texts.some((text) => text.includes("\u001b[32m"))).toBe(true);
  });
});

describe("xssCorpus", () => {
  const s = scenario("xssCorpus");
  const rows = [...XSS_CORPUS, ...XSS_CONTROLS];

  it("holds one run per corpus row and control", () => {
    expect(s.runs.snapshot).toHaveLength(rows.length);
    expect(s.runs.snapshot.map((r) => r.branch)).toEqual(
      rows.map((row) => xssCorpusBranch(row.id)),
    );
  });

  it.each(rows.map((row) => [row.id, row] as const))(
    "plays row %s through the Issue body and one log line",
    (_id, row) => {
      const run = snapshotRun(s, xssCorpusBranch(row.id));
      expect(run.issue).not.toBeNull();
      expect(s.issues.snapshot.some((i) => i.number === run.issue)).toBe(true);
      expect(s.issueBodies[run.issue!]).toBe(row.payload);
      expect(s.logs[run.branch]).toEqual([
        { at: 0, value: [{ seq: 1, text: row.payload }] },
      ]);
    },
  );
});

describe("empty", () => {
  it("holds nothing", () => {
    const s = scenario("empty");
    expect(s.runs.snapshot).toEqual([]);
    expect(s.runs.events).toEqual([]);
    expect(s.issues.snapshot).toEqual([]);
    expect(s.issues.events).toEqual([]);
    expect(s.logs).toEqual({});
  });
});

describe("parkedRun", () => {
  it("parks a run that was not parked, with open questions", () => {
    const s = scenario("parkedRun");
    const moves = upserts(s);
    expect(moves).toHaveLength(1);
    const [move] = moves;
    expect(move!.item.phase).toBe(RunPhase.Parked);
    expect(move!.item.openQuestions).toBeGreaterThan(0);
    expect(snapshotRun(s, move!.item.branch).phase).not.toBe(RunPhase.Parked);
  });
});

describe("reconnecting", () => {
  it("goes live, reconnects, then goes live again", () => {
    const states: ConnectionState[] = [];
    for (const { value } of scenario("reconnecting").runs.events) {
      if (value.kind === LiveEventKind.Status) states.push(value.state);
    }
    expect(states).toEqual([
      ConnectionState.Live,
      ConnectionState.Reconnecting,
      ConnectionState.Live,
    ]);
  });
});
