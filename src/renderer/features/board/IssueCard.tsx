import type { Issue } from "../../../shared/domain/issue";
import { ExternalLink } from "../../ui/ExternalLink";

// No detail link: an Issue with no run has no run detail.
export function IssueCard({ issue }: { issue: Issue }) {
  return (
    <article className="flex flex-col gap-1 rounded border border-dashed border-neutral-400 p-2">
      <span data-testid="issue-card-number" className="text-xs">
        <ExternalLink href={issue.url}>
          {`#${String(issue.number)}`}
        </ExternalLink>
      </span>
      <span data-testid="issue-card-title" className="text-sm">
        {issue.title}
      </span>
    </article>
  );
}
