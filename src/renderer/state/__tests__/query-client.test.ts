import type { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import type { RunsEvent } from "../../../shared/contract/studio-live";
import { ConnectionState } from "../../../shared/domain/enums/live/connection-states";
import { LiveEventKind } from "../../../shared/domain/enums/live/live-event-kinds";
import { LiveSource } from "../../../shared/domain/enums/live/live-sources";
import { RunPhase } from "../../../shared/domain/enums/runs/run-phases";
import type { RepoId } from "../../../shared/domain/repo";
import type { Run } from "../../../shared/domain/run";
import {
  createQueryClient,
  invalidateRunDetailOnRunsEvent,
  runDetailQueryKey,
} from "../query-client";

const REPO = "owner/repo" as RepoId;
const OTHER_REPO = "owner/other" as RepoId;
const SINCE = "2026-12-04T10:00:00+00:00";

function run(branch: string): Run {
  return {
    repo: REPO,
    branch,
    phase: RunPhase.Queued,
    updatedAt: SINCE,
    openQuestions: 0,
    pr: null,
    issue: null,
  };
}

const KEY_A = runDetailQueryKey(REPO, "a");
const KEY_B = runDetailQueryKey(REPO, "b");
const KEY_OTHER_A = runDetailQueryKey(OTHER_REPO, "a");

function seeded(): QueryClient {
  const client = createQueryClient();
  client.setQueryData(KEY_A, { branch: "a" });
  client.setQueryData(KEY_B, { branch: "b" });
  client.setQueryData(KEY_OTHER_A, { branch: "a" });
  return client;
}

function invalidated(client: QueryClient, key: readonly unknown[]): boolean {
  return client.getQueryState(key)?.isInvalidated ?? false;
}

describe("createQueryClient", () => {
  it("sets 03's query defaults", () => {
    expect(createQueryClient().getDefaultOptions().queries).toEqual({
      networkMode: "always",
      retry: 1,
      staleTime: 30_000,
    });
  });
});

describe("runDetailQueryKey", () => {
  it("is runDetail, repo, branch", () => {
    expect(runDetailQueryKey(REPO, "a")).toEqual(["runDetail", REPO, "a"]);
  });
});

describe("invalidateRunDetailOnRunsEvent", () => {
  it("invalidates only the upserted run's detail", () => {
    const client = seeded();
    invalidateRunDetailOnRunsEvent(client, REPO, {
      kind: LiveEventKind.Upsert,
      item: run("a"),
    });
    expect(invalidated(client, KEY_A)).toBe(true);
    expect(invalidated(client, KEY_B)).toBe(false);
    expect(invalidated(client, KEY_OTHER_A)).toBe(false);
  });

  it("invalidates only the removed run's detail", () => {
    const client = seeded();
    invalidateRunDetailOnRunsEvent(client, REPO, {
      kind: LiveEventKind.Remove,
      id: "b",
    });
    expect(invalidated(client, KEY_A)).toBe(false);
    expect(invalidated(client, KEY_B)).toBe(true);
    expect(invalidated(client, KEY_OTHER_A)).toBe(false);
  });

  it.each<[string, RunsEvent]>([
    ["snapshot", { kind: LiveEventKind.Snapshot, items: [run("a"), run("b")] }],
    [
      "status",
      {
        kind: LiveEventKind.Status,
        source: LiveSource.Watch,
        state: ConnectionState.Live,
        since: SINCE,
      },
    ],
  ])("invalidates nothing on a %s event", (_name, event) => {
    const client = seeded();
    invalidateRunDetailOnRunsEvent(client, REPO, event);
    expect(invalidated(client, KEY_A)).toBe(false);
    expect(invalidated(client, KEY_B)).toBe(false);
    expect(invalidated(client, KEY_OTHER_A)).toBe(false);
  });
});
