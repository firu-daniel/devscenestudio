import type { RepoId } from "./repo";

// `title` is plain text; the markdown body is not on this type.
export interface Issue {
  readonly repo: RepoId;
  readonly number: number;
  readonly title: string;
  readonly url: string;
}

// `body` is the Issue's markdown as `gh` returns it: untrusted and unsanitised,
// rendered only by the renderer's `SafeMarkdown` (05 §3 "Sanitise at the sink").
// Requested data: it travels on `getRunDetail`, never on the pushed `Issue`.
// No body is `""`, never `null`.
export interface IssueDetail extends Issue {
  readonly body: string;
}
