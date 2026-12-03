import type { RepoId } from "./repo";

// `title` is plain text; the markdown body is not on this type.
export interface Issue {
  readonly repo: RepoId;
  readonly number: number;
  readonly title: string;
  readonly url: string;
}
