import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RunsEvent } from "../../../shared/contract/studio-live";
import { LiveEventKind } from "../../../shared/domain/enums/live/live-event-kinds";
import { RunDetailErrorCode } from "../../../shared/domain/enums/runs/run-detail-error-codes";
import { RunPhase } from "../../../shared/domain/enums/runs/run-phases";
import type { RepoId } from "../../../shared/domain/repo";
import { createFixtureStudio, FIXTURE_MARKER, FIXTURE_REPO } from "../fixture";
import { DEFAULT_SCENARIO, scenarios } from "../fixtures";
import type { Scenario } from "../fixtures";
import { FIXTURE_REPO as COMMON_FIXTURE_REPO } from "../fixtures/common";
import { XSS_CORPUS, xssCorpusBranch } from "../fixtures/xss-corpus-rows";

const defaultScenario = scenarios[DEFAULT_SCENARIO]!;

describe("FIXTURE_MARKER", () => {
  it("is the literal scripts/check-fixture-marker.mjs restates", () => {
    expect(FIXTURE_MARKER).toBe("studio-browser-fixture");
  });
});

describe("createFixtureStudio", () => {
  it("names busyBoard as the default scenario", () => {
    expect(DEFAULT_SCENARIO).toBe("busyBoard");
  });

  it("plays the default scenario when ?scenario= is absent", () => {
    expect(createFixtureStudio("").versions).toEqual(defaultScenario.versions);
    expect(createFixtureStudio("?speed=0").versions).toEqual(
      defaultScenario.versions,
    );
  });

  it("plays the scenario named in ?scenario=", () => {
    expect(createFixtureStudio("?scenario=busyBoard").versions).toEqual(
      defaultScenario.versions,
    );
  });

  it("rejects an unknown scenario and lists the known ones", () => {
    expect(() => createFixtureStudio("?scenario=nope")).toThrow(
      'Unknown scenario "nope". Known scenarios: busyBoard, empty, parkedRun, reconnecting, xssCorpus.',
    );
    expect(() => createFixtureStudio("?scenario=nope")).toThrow(
      new RegExp(`^${FIXTURE_MARKER}: Unknown scenario "nope"`),
    );
  });

  it("does not treat inherited object keys as scenarios", () => {
    expect(() => createFixtureStudio("?scenario=toString")).toThrow(
      /Unknown scenario/,
    );
  });

  it("rejects a speed other than 0", () => {
    expect(() => createFixtureStudio("?speed=fast")).toThrow(
      'Unsupported speed "fast". Use ?speed=0, or omit it for real time.',
    );
    expect(() => createFixtureStudio("?speed=fast")).toThrow(
      new RegExp(`^${FIXTURE_MARKER}: Unsupported speed "fast"`),
    );
  });

  it("gives each adapter its own frozen copy of the scenario data", () => {
    const api = createFixtureStudio("");
    expect(Object.isFrozen(api.versions)).toBe(true);
    expect(api.versions).not.toBe(defaultScenario.versions);
  });
});

describe("createFixtureStudio live members", () => {
  const repo = "owner/repo" as RepoId;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each(Object.keys(scenarios))(
    "plays scenario %s to the end at ?speed=0",
    async (name) => {
      const scenario = scenarios[name]!;
      const branch = Object.keys(scenario.logs)[0] ?? "fixture/no-logs";
      const api = createFixtureStudio(`?scenario=${name}&speed=0`);
      const onRuns = vi.fn();
      const onIssues = vi.fn();
      const onLogs = vi.fn();
      api.onRunsUpdated(repo, onRuns);
      api.onIssuesUpdated(repo, onIssues);
      api.onLogLines(repo, branch, onLogs);

      await vi.runAllTimersAsync();

      for (const [cb, track] of [
        [onRuns, scenario.runs],
        [onIssues, scenario.issues],
      ] as const) {
        expect(cb).toHaveBeenCalledTimes(1 + track.events.length);
        const [first] = cb.mock.calls[0]! as [
          { kind: string; items: readonly unknown[] },
        ];
        expect(first.kind).toBe(LiveEventKind.Snapshot);
        expect(first.items).toHaveLength(track.snapshot.length);
        track.events.forEach((event, i) => {
          expect(cb.mock.calls[i + 1]![0]).toEqual(event.value);
        });
      }
      expect(onLogs).toHaveBeenCalledTimes(scenario.logs[branch]?.length ?? 0);
    },
  );

  it("sends the snapshot asynchronously", async () => {
    const cb = vi.fn();
    createFixtureStudio("").onRunsUpdated(repo, cb);
    expect(cb).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(0);
    expect(cb).toHaveBeenCalledTimes(1);
    expect((cb.mock.calls[0]![0] as RunsEvent).kind).toBe(
      LiveEventKind.Snapshot,
    );
  });

  it("plays timed events in real time without ?speed=", async () => {
    const at = defaultScenario.runs.events[0]!.at;
    const cb = vi.fn();
    createFixtureStudio("").onRunsUpdated(repo, cb);
    await vi.advanceTimersByTimeAsync(at - 1);
    expect(cb).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(cb).toHaveBeenCalledTimes(2);
    expect(cb.mock.calls[1]![0]).toEqual(defaultScenario.runs.events[0]!.value);
  });

  it("clears every timer when unsubscribed before the first tick", async () => {
    const cb = vi.fn();
    const api = createFixtureStudio("?scenario=busyBoard");
    const branch = Object.keys(scenarios.busyBoard!.logs)[0]!;
    const unsubscribes = [
      api.onRunsUpdated(repo, cb),
      api.onIssuesUpdated(repo, cb),
      api.onLogLines(repo, branch, cb),
    ];
    for (const unsubscribe of unsubscribes) {
      expect(unsubscribe()).toBeUndefined();
      expect(unsubscribe()).toBeUndefined();
    }
    expect(vi.getTimerCount()).toBe(0);
    await vi.runAllTimersAsync();
    expect(cb).not.toHaveBeenCalled();
  });

  it("clears the remaining timers when unsubscribed mid-play", async () => {
    const cb = vi.fn();
    const api = createFixtureStudio("?scenario=busyBoard");
    const branch = Object.keys(scenarios.busyBoard!.logs)[0]!;
    const unsubscribes = [
      api.onRunsUpdated(repo, cb),
      api.onLogLines(repo, branch, cb),
    ];
    await vi.advanceTimersByTimeAsync(0);
    const delivered = cb.mock.calls.length;
    expect(delivered).toBeGreaterThan(0);
    for (const unsubscribe of unsubscribes) {
      expect(unsubscribe()).toBeUndefined();
      expect(unsubscribe()).toBeUndefined();
    }
    expect(vi.getTimerCount()).toBe(0);
    await vi.runAllTimersAsync();
    expect(cb).toHaveBeenCalledTimes(delivered);
  });

  it("delivers a fresh deep-frozen copy to each subscription", async () => {
    const api = createFixtureStudio("?speed=0");
    const a = vi.fn();
    const b = vi.fn();
    api.onRunsUpdated(repo, a);
    api.onRunsUpdated(repo, b);
    await vi.advanceTimersByTimeAsync(0);
    const events = [a, b].map(
      (cb) => cb.mock.calls[0]![0] as Extract<RunsEvent, { items: unknown }>,
    );
    for (const event of events) {
      expect(Object.isFrozen(event)).toBe(true);
      expect(Object.isFrozen(event.items)).toBe(true);
      expect(Object.isFrozen(event.items[0])).toBe(true);
      expect(event.items).not.toBe(defaultScenario.runs.snapshot);
    }
    expect(events[0]).toEqual(events[1]);
    expect(events[0]).not.toBe(events[1]);
  });

  it("never calls back for a branch with no logs", async () => {
    const cb = vi.fn();
    const unsubscribe = createFixtureStudio("?speed=0").onLogLines(
      repo,
      "fixture/no-logs",
      cb,
    );
    await vi.runAllTimersAsync();
    expect(cb).not.toHaveBeenCalled();
    expect(unsubscribe()).toBeUndefined();
    expect(unsubscribe()).toBeUndefined();
  });

  it("accepts setVisible either way", () => {
    const api = createFixtureStudio("");
    expect(api.setVisible(true)).toBeUndefined();
    expect(api.setVisible(false)).toBeUndefined();
  });
});

describe("FIXTURE_REPO", () => {
  it("is exported by the adapter module", () => {
    expect(FIXTURE_REPO).toBe(COMMON_FIXTURE_REPO);
  });
});

describe("createFixtureStudio getRunDetail", () => {
  const repo = "owner/repo" as RepoId;
  const busyBoard = scenarios.busyBoard!;
  const loggedBranch = Object.keys(busyBoard.logs)[0]!;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const detail = async (search: string, branch: string) => {
    const pending = createFixtureStudio(search).getRunDetail(repo, branch);
    await vi.advanceTimersByTimeAsync(0);
    return pending;
  };

  it("is asynchronous", async () => {
    let settled = false;
    const pending = createFixtureStudio("")
      .getRunDetail(repo, loggedBranch)
      .then(() => {
        settled = true;
      });
    await Promise.resolve();
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(0);
    await pending;
    expect(settled).toBe(true);
  });

  it.each(Object.keys(scenarios))(
    "answers ok for every snapshot run in scenario %s",
    async (name) => {
      const api = createFixtureStudio(`?scenario=${name}`);
      for (const run of scenarios[name]!.runs.snapshot) {
        const pending = api.getRunDetail(repo, run.branch);
        await vi.advanceTimersByTimeAsync(0);
        const result = await pending;
        expect(result.ok).toBe(true);
        if (result.ok) expect(result.value.run).toEqual(run);
      }
    },
  );

  it("carries the logging run's linked Issue", async () => {
    const run = busyBoard.runs.snapshot.find((r) => r.branch === loggedBranch)!;
    expect(run.issue).not.toBeNull();
    const snapshotIssue = busyBoard.issues.snapshot.find(
      (i) => i.number === run.issue,
    );
    expect(snapshotIssue).toBeDefined();
    const result = await detail("", loggedBranch);
    expect(result.ok && result.value.issue).toEqual({
      ...snapshotIssue,
      body: busyBoard.issueBodies[run.issue!],
    });
  });

  it('answers body "" for an Issue absent from issueBodies', async () => {
    // Registered through the registry `?scenario=` reads, and removed again.
    const registry = scenarios as Record<string, Scenario>;
    registry.noBodies = { ...scenarios.parkedRun!, issueBodies: {} };
    try {
      const run = registry.noBodies.runs.snapshot.find(
        (r) => r.issue !== null,
      )!;
      const result = await detail("?scenario=noBodies", run.branch);
      expect(result.ok && result.value.issue?.number).toBe(run.issue);
      expect(result.ok && result.value.issue?.body).toBe("");
    } finally {
      delete registry.noBodies;
    }
  });

  it("answers an xssCorpus run with its row's payload as the Issue body", async () => {
    const result = await detail("?scenario=xssCorpus", xssCorpusBranch("01"));
    expect(result.ok && result.value.issue?.body).toBe(XSS_CORPUS[0]!.payload);
  });

  it("gives issue null for a run with no Issue", async () => {
    const run = busyBoard.runs.snapshot.find((r) => r.issue === null)!;
    const result = await detail("", run.branch);
    expect(result.ok).toBe(true);
    expect(result.ok && result.value.issue).toBeNull();
  });

  it("answers not_found for an unknown branch", async () => {
    const result = await detail("?scenario=empty", "fixture/nope");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe(RunDetailErrorCode.NotFound);
      expect(result.error.message).toContain("fixture/nope");
      expect(result.error.message).toContain("empty");
    }
  });

  it("reflects a delivered upsert, not the stale snapshot", async () => {
    const api = createFixtureStudio("?scenario=busyBoard&speed=0");
    api.onRunsUpdated(repo, () => {});
    await vi.runAllTimersAsync();
    const pending = api.getRunDetail(repo, "fixture/card-001");
    await vi.advanceTimersByTimeAsync(0);
    const result = await pending;
    expect(result.ok && result.value.run.phase).toBe(RunPhase.Running);
  });

  it("resolves a deep-frozen value", async () => {
    const result = await detail("", loggedBranch);
    expect(Object.isFrozen(result)).toBe(true);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(Object.isFrozen(result.value)).toBe(true);
      expect(Object.isFrozen(result.value.run)).toBe(true);
      expect(Object.isFrozen(result.value.issue)).toBe(true);
    }
  });
});
