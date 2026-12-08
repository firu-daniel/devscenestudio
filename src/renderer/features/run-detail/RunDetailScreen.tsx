import type { ReactNode } from "react";
import { Link } from "react-router";
import type { RepoId } from "../../../shared/domain/repo";
import type { RunDetail } from "../../../shared/domain/run-detail";
import { SafeMarkdown } from "../../markdown/SafeMarkdown";
import { ExternalLink } from "../../ui/ExternalLink";
import { LogTail } from "../log-tail/LogTail";
import { BOARD_PATH } from "./paths";
import { useRunDetail } from "./use-run-detail";

function RunDetailFrame({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-col gap-4 p-6">
      <Link to={BOARD_PATH} className="self-start underline">
        Back to board
      </Link>
      {children}
    </main>
  );
}

export function RunDetailErrorState({ message }: { message: string }) {
  return (
    <RunDetailFrame>
      <p role="alert" data-testid="run-detail-error">
        {message}
      </p>
    </RunDetailFrame>
  );
}

function RunDetailBody({
  repo,
  branch,
  detail,
}: {
  repo: RepoId;
  branch: string;
  detail: RunDetail;
}) {
  const { run, issue } = detail;
  return (
    <section data-testid="run-detail" className="flex flex-col gap-2">
      <h1 className="text-xl font-semibold" data-testid="run-detail-branch">
        {run.branch}
      </h1>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt>Phase</dt>
        <dd data-testid="run-detail-phase">{run.phase}</dd>
        <dt>Updated</dt>
        <dd>{run.updatedAt}</dd>
        <dt>Open questions</dt>
        <dd>{run.openQuestions}</dd>
        {run.pr && (
          <>
            <dt>Pull request</dt>
            <dd data-testid="run-detail-pr">
              <ExternalLink href={run.pr.url}>
                {`#${String(run.pr.number)}`}
              </ExternalLink>
            </dd>
          </>
        )}
        <dt>Issue</dt>
        <dd data-testid="run-detail-issue">
          {issue ? (
            <ExternalLink href={issue.url}>
              {`#${String(issue.number)} ${issue.title}`}
            </ExternalLink>
          ) : (
            "No linked Issue"
          )}
        </dd>
      </dl>
      {issue && (
        <section
          data-testid="run-detail-issue-body"
          className="flex flex-col gap-1"
        >
          <h2 className="text-lg font-semibold">Issue description</h2>
          {issue.body.trim() === "" ? (
            <p data-testid="run-detail-issue-body-empty">No description.</p>
          ) : (
            <SafeMarkdown markdown={issue.body} />
          )}
        </section>
      )}
      <LogTail repo={repo} branch={branch} />
    </section>
  );
}

export function RunDetailScreen({
  repo,
  branch,
}: {
  repo: RepoId;
  branch: string;
}) {
  const query = useRunDetail(repo, branch);
  switch (query.status) {
    case "pending":
      return (
        <RunDetailFrame>
          <p data-testid="run-detail-loading">Loading…</p>
        </RunDetailFrame>
      );
    case "error":
      return <RunDetailErrorState message={query.error.message} />;
    case "success":
      return (
        <RunDetailFrame>
          <RunDetailBody repo={repo} branch={branch} detail={query.data} />
        </RunDetailFrame>
      );
  }
}
