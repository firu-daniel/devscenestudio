import { FIXTURE_VERSIONS } from "./common";
import type { Scenario } from "./index";

export const empty: Scenario = {
  versions: FIXTURE_VERSIONS,
  runs: { snapshot: [], events: [] },
  issues: { snapshot: [], events: [] },
  logs: {},
  issueBodies: {},
};
