import type { StudioApi } from "../../shared/contract/studio-api";
import type { Unsubscribe } from "../../shared/contract/studio-live";
import { DEFAULT_SCENARIO, scenarios } from "./fixtures";

// The browser-mode adapter: an in-memory StudioApi playing one scenario. main.tsx loads
// this module with a dynamic import only when MODE === "browser", so the Electron build
// carries no fixture code. The scenario comes from the URL, not storage: the harness QA
// agent clears storage between cases (06 §6). The live members subscribe to nothing until
// the fixture event player issue fills them in.
const unsubscribeNothing: Unsubscribe = () => {};

export function createFixtureStudio(search: string): StudioApi {
  const name = new URLSearchParams(search).get("scenario") ?? DEFAULT_SCENARIO;
  if (!Object.hasOwn(scenarios, name)) {
    const known = Object.keys(scenarios).join(", ");
    throw new Error(`Unknown scenario "${name}". Known scenarios: ${known}.`);
  }
  const scenario = scenarios[name]!;
  return {
    versions: Object.freeze({ ...scenario.versions }),
    onRunsUpdated: () => unsubscribeNothing,
    onIssuesUpdated: () => unsubscribeNothing,
    onLogLines: () => unsubscribeNothing,
    setVisible: () => {},
  };
}
