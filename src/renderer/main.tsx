import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import type { StudioApi } from "../shared/contract/studio-api";
import type { RepoId } from "../shared/domain/repo";
import { App } from "./App";
import { createBoardStore } from "./state/board-store";
import { createQueryClient } from "./state/query-client";
import { createIpcStudio } from "./studio/ipc";
import { installStudio } from "./studio/studio";
import { StartupError } from "./ui/StartupError";
import "./styles.css";

// Day 2's repo picker replaces this.
const ELECTRON_REPO = "devscene/studio" as RepoId;

// Composition root: picks the StudioApi adapter by build mode, never by whether
// `window.studio` exists (07 §2 row 14). Vite replaces `import.meta.env.MODE` statically,
// and the dynamic import keeps the fixture code out of the Electron build.
async function createStudio(): Promise<{ studio: StudioApi; repo: RepoId }> {
  if (import.meta.env.MODE === "browser") {
    const { createFixtureStudio, FIXTURE_REPO } =
      await import("./studio/fixture");
    return {
      studio: createFixtureStudio(window.location.search),
      repo: FIXTURE_REPO,
    };
  }
  return { studio: createIpcStudio(), repo: ELECTRON_REPO };
}

const container = document.getElementById("root");
if (!container) throw new Error("#root is missing from index.html");
const root = createRoot(container);
const render = (node: ReactNode) =>
  root.render(<StrictMode>{node}</StrictMode>);

try {
  const { studio, repo } = await createStudio();
  installStudio(studio);
  render(
    <App
      repo={repo}
      queryClient={createQueryClient()}
      boardStore={createBoardStore()}
    />,
  );
} catch (error) {
  render(
    <StartupError
      message={error instanceof Error ? error.message : String(error)}
    />,
  );
}
