import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { StudioApi } from "../../shared/contract/studio-api";
import { RunDetailErrorCode } from "../../shared/domain/enums/runs/run-detail-error-codes";
import { RunPhase } from "../../shared/domain/enums/runs/run-phases";
import type { RepoId } from "../../shared/domain/repo";
import { err, ok } from "../../shared/domain/result";
import type { Result } from "../../shared/domain/result";
import type { Run } from "../../shared/domain/run";
import type { RunDetail, RunDetailError } from "../../shared/domain/run-detail";
import { App } from "../App";
import { createBoardStore } from "../state/board-store";
import { createQueryClient } from "../state/query-client";
import { installStudio } from "../studio/studio";

const REPO = "owner/repo" as RepoId;
const SLASHED = "fixture/slashed-branch";
const ISSUE_BODY = "Fix **the board**";

function run(branch: string): Run {
  return {
    repo: REPO,
    branch,
    phase: RunPhase.Running,
    updatedAt: "2026-12-04T10:00:00+00:00",
    openQuestions: 0,
    pr: null,
    issue: null,
  };
}

let subscribedRepos: RepoId[];

function fakeStudio(): StudioApi {
  return {
    versions: { electron: "45.5.0", chrome: "156.0.0.0", node: "24.22.3" },
    onRunsUpdated: (repo) => {
      subscribedRepos.push(repo);
      return () => {};
    },
    onIssuesUpdated: (repo) => {
      subscribedRepos.push(repo);
      return () => {};
    },
    onLogLines: () => () => {},
    setVisible: () => {},
    getRunDetail: (_repo, branch) => Promise.resolve(detailOf(branch)),
  };
}

function detailOf(branch: string): Result<RunDetail, RunDetailError> {
  if (branch === SLASHED) {
    return ok({
      run: run(branch),
      issue: {
        repo: REPO,
        number: 7,
        title: "Slashed branch",
        url: "https://github.invalid/o/r/issues/7",
        body: ISSUE_BODY,
      },
    });
  }
  return err({ code: RunDetailErrorCode.NotFound, message: "No such run" });
}

function renderApp(): void {
  render(
    <App
      repo={REPO}
      queryClient={createQueryClient()}
      boardStore={createBoardStore()}
    />,
  );
}

beforeEach(() => {
  subscribedRepos = [];
  installStudio(fakeStudio());
});

afterEach(() => {
  window.location.hash = "";
});

describe("App", () => {
  it("shows the runtime versions from the installed StudioApi in the footer", () => {
    window.location.hash = "#/";
    renderApp();
    const versions = screen.getByTestId("versions");
    expect(versions.closest("footer")).not.toBeNull();
    expect(versions).toHaveTextContent(
      "Electron 45.5.0 · Chromium 156.0.0.0 · Node 24.22.3",
    );
  });

  it("renders the board at #/", () => {
    window.location.hash = "#/";
    renderApp();
    expect(screen.getByTestId("board")).toBeInTheDocument();
  });

  it("round-trips a branch containing / through the hash router", async () => {
    window.location.hash = `#/run/${encodeURIComponent(SLASHED)}`;
    renderApp();
    const detail = await screen.findByTestId("run-detail");
    const branch = within(detail).getByTestId("run-detail-branch");
    expect(branch).toHaveTextContent(SLASHED);
    const markdown = within(detail).getByTestId("safe-markdown");
    expect(markdown.querySelector("strong")).toHaveTextContent("the board");
  });

  it("subscribes the live topics with the repo passed to App", () => {
    window.location.hash = "#/";
    renderApp();
    expect(subscribedRepos.length).toBeGreaterThan(0);
    expect(subscribedRepos.every((repo) => repo === REPO)).toBe(true);
  });
});
