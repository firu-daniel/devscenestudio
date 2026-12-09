import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import type { StudioApi } from "../../../../shared/contract/studio-api";
import { RunDetailErrorCode } from "../../../../shared/domain/enums/runs/run-detail-error-codes";
import { RunPhase } from "../../../../shared/domain/enums/runs/run-phases";
import type { IssueDetail } from "../../../../shared/domain/issue";
import type { RepoId } from "../../../../shared/domain/repo";
import { err, ok } from "../../../../shared/domain/result";
import type { Result } from "../../../../shared/domain/result";
import type {
  RunDetail,
  RunDetailError,
} from "../../../../shared/domain/run-detail";
import type { Run } from "../../../../shared/domain/run";
import { createQueryClient } from "../../../state/query-client";
import { installStudio } from "../../../studio/studio";
import { RUN_DETAIL_ROUTE, runDetailPath } from "../paths";
import { RunDetailRoute } from "../RunDetailRoute";
import { RunDetailScreen } from "../RunDetailScreen";

const REPO = "owner/repo" as RepoId;
const BRANCH = "fixture/card-001";
const PR_URL = "https://github.invalid/o/r/pull/17";

type DetailResult = Result<RunDetail, RunDetailError>;

function run(branch: string): Run {
  return {
    repo: REPO,
    branch,
    phase: RunPhase.Running,
    updatedAt: "2026-12-04T10:00:00+00:00",
    openQuestions: 2,
    pr: { number: 17, url: PR_URL, merged: false },
    issue: 42,
  };
}

const ISSUE: IssueDetail = {
  repo: REPO,
  number: 42,
  title: "Board columns",
  url: "https://github.invalid/o/r/issues/42",
  body: "**Steps** to [reproduce](https://example.invalid/r)",
};

// The fake echoes the branch it was asked for, so the rendered branch is the one requested.
function answering(result: (branch: string) => DetailResult): StudioApi {
  return {
    versions: { electron: "0", chrome: "0", node: "0" },
    onRunsUpdated: () => () => {},
    onIssuesUpdated: () => () => {},
    onLogLines: () => () => {},
    setVisible: () => {},
    getRunDetail: (_repo, branch) => Promise.resolve(result(branch)),
  };
}

function withIssue(issue: IssueDetail | null): StudioApi {
  return answering((branch) => ok({ run: run(branch), issue }));
}

function wrap(ui: ReactNode, initialEntries: string[] = ["/"]): void {
  const client = createQueryClient();
  client.setDefaultOptions({
    queries: { ...client.getDefaultOptions().queries, retry: false },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  installStudio(withIssue(ISSUE));
});

describe("RunDetailScreen", () => {
  it("shows the loading state first", async () => {
    wrap(<RunDetailScreen repo={REPO} branch={BRANCH} />);
    expect(screen.getByTestId("run-detail-loading")).toBeInTheDocument();
    expect(await screen.findByTestId("run-detail")).toBeInTheDocument();
  });

  it("renders the run, its linked Issue and the log tail", async () => {
    wrap(<RunDetailScreen repo={REPO} branch={BRANCH} />);
    await screen.findByTestId("run-detail");
    expect(screen.getByTestId("run-detail-branch")).toHaveTextContent(BRANCH);
    expect(screen.getByTestId("run-detail-phase")).toHaveTextContent(
      RunPhase.Running,
    );
    expect(screen.getByTestId("run-detail-issue")).toHaveTextContent(
      "#42 Board columns",
    );
    expect(screen.getByTestId("run-detail-pr")).toHaveTextContent("#17");
    expect(screen.getByTestId("log-tail")).toBeInTheDocument();
  });

  it("renders the no-Issue line when the run has none", async () => {
    installStudio(withIssue(null));
    wrap(<RunDetailScreen repo={REPO} branch={BRANCH} />);
    expect(await screen.findByTestId("run-detail-issue")).toHaveTextContent(
      "No linked Issue",
    );
  });

  it("renders the error state with the error's message", async () => {
    const error: RunDetailError = {
      code: RunDetailErrorCode.NotFound,
      message: "No such run.",
    };
    installStudio(answering(() => err(error)));
    wrap(<RunDetailScreen repo={REPO} branch={BRANCH} />);
    expect(await screen.findByTestId("run-detail-error")).toHaveTextContent(
      "No such run.",
    );
  });

  it("renders the Issue body through SafeMarkdown", async () => {
    wrap(<RunDetailScreen repo={REPO} branch={BRANCH} />);
    const section = await screen.findByTestId("run-detail-issue-body");
    const markdown = within(section).getByTestId("safe-markdown");
    expect(markdown.querySelector("strong")).toHaveTextContent("Steps");
    expect(
      markdown.querySelector('a[href="https://example.invalid/r"]'),
    ).not.toBeNull();
  });

  it("renders the empty-body line instead of SafeMarkdown", async () => {
    installStudio(withIssue({ ...ISSUE, body: "" }));
    wrap(<RunDetailScreen repo={REPO} branch={BRANCH} />);
    const section = await screen.findByTestId("run-detail-issue-body");
    expect(
      within(section).getByTestId("run-detail-issue-body-empty"),
    ).toHaveTextContent("No description.");
    expect(screen.queryByTestId("safe-markdown")).toBeNull();
  });

  it("renders no Issue body section when the run has no Issue", async () => {
    installStudio(withIssue(null));
    wrap(<RunDetailScreen repo={REPO} branch={BRANCH} />);
    await screen.findByTestId("run-detail");
    expect(screen.queryByTestId("run-detail-issue-body")).toBeNull();
  });

  it("renders no img from a hostile body", async () => {
    installStudio(
      withIssue({ ...ISSUE, body: "<img src=x onerror=alert(1)>" }),
    );
    wrap(<RunDetailScreen repo={REPO} branch={BRANCH} />);
    const section = await screen.findByTestId("run-detail-issue-body");
    expect(section.querySelector("img")).toBeNull();
  });

  it("does not navigate when an external link is clicked", async () => {
    wrap(<RunDetailScreen repo={REPO} branch={BRANCH} />);
    const pr = await screen.findByTestId("run-detail-pr");
    const link = within(pr).getByRole("link");
    expect(link).toHaveAttribute("href", PR_URL);

    const before = window.location.href;
    expect(fireEvent.click(link)).toBe(false);
    expect(window.location.href).toBe(before);
  });
});

describe("runDetailPath", () => {
  it("keeps a slashed branch in one segment", () => {
    const path = runDetailPath(BRANCH);
    expect(path.startsWith("/run/")).toBe(true);
    expect(path.slice("/run/".length)).not.toContain("/");
  });
});

describe("RunDetailRoute", () => {
  it("hands the screen the decoded branch", async () => {
    const branch = "fixture/a:b";
    wrap(
      <Routes>
        <Route
          path={RUN_DETAIL_ROUTE}
          element={<RunDetailRoute repo={REPO} />}
        />
      </Routes>,
      [runDetailPath(branch)],
    );
    expect(await screen.findByTestId("run-detail-branch")).toHaveTextContent(
      branch,
    );
  });
});
