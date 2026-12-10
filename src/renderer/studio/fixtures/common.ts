import type { StudioApi } from "../../../shared/contract/studio-api";
import type { RepoId } from "../../../shared/domain/repo";

// `RepoId` has no mint function (src/shared/domain/repo.ts), hence the cast.
export const FIXTURE_REPO = "devscene/fixture" as RepoId;

export const FIXTURE_VERSIONS: StudioApi["versions"] = {
  electron: "fixture",
  chrome: "fixture",
  node: "fixture",
};

// Every fixture timestamp derives from this instant, so the data is deterministic.
export const FIXTURE_NOW = Date.UTC(2026, 10, 30, 12, 0, 0);

// ISO-8601 with the `Z` offset, as `Run.updatedAt` and `status.since` require.
export function isoMinutesBefore(minutes: number): string {
  return new Date(FIXTURE_NOW - minutes * 60_000).toISOString();
}

// `github.invalid` is a reserved, unresolvable host: no fixture link can reach the network.
export function issueUrl(n: number): string {
  return `https://github.invalid/devscene/fixture/issues/${n}`;
}

export function pullUrl(n: number): string {
  return `https://github.invalid/devscene/fixture/pull/${n}`;
}
