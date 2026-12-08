import { Link } from "react-router";
import type { Run } from "../../../shared/domain/run";
import { ExternalLink } from "../../ui/ExternalLink";
import { runDetailPath } from "../run-detail/paths";

// The detail link is stretched over the card (`after:inset-0`) instead of wrapping it: an `<a>`
// inside an `<a>` is invalid HTML. The PR link sits above it (`relative z-10`), so a click on it
// never reaches the detail link.
export function RunCard({ run }: { run: Run }) {
  return (
    <article className="relative flex flex-col gap-1 rounded border-l-4 border-sky-500 bg-sky-50 p-2 dark:bg-sky-950">
      <Link
        to={runDetailPath(run.branch)}
        data-testid="run-card-link"
        className="font-mono text-sm break-all after:absolute after:inset-0"
      >
        {run.branch}
      </Link>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span
          data-testid="run-card-phase"
          className="rounded-full bg-sky-200 px-2 py-0.5 dark:bg-sky-800"
        >
          {run.phase}
        </span>
        {run.openQuestions > 0 && (
          <span data-testid="run-card-questions">
            {`${String(run.openQuestions)} open questions`}
          </span>
        )}
        {run.issue !== null && (
          <span data-testid="run-card-issue">{`#${String(run.issue)}`}</span>
        )}
        {run.pr && (
          <span data-testid="run-card-pr" className="relative z-10">
            <ExternalLink href={run.pr.url}>
              {`PR #${String(run.pr.number)}`}
            </ExternalLink>
            {run.pr.merged && (
              <span data-testid="run-card-pr-merged"> (merged)</span>
            )}
          </span>
        )}
      </div>
    </article>
  );
}
