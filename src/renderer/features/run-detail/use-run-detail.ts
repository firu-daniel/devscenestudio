import { useQuery } from "@tanstack/react-query";
import type { RepoId } from "../../../shared/domain/repo";
import type { RunDetailError } from "../../../shared/domain/run-detail";
import { runDetailQueryKey } from "../../state/query-client";
import { getStudio } from "../../studio/studio";

export class RunDetailQueryError extends Error {
  readonly detail: RunDetailError;

  constructor(detail: RunDetailError) {
    super(detail.message);
    this.name = "RunDetailQueryError";
    this.detail = detail;
  }
}

// The `queryFn` unwraps the `Result` and throws on error (07 §3.5). The key is the one the
// runs-event bridge invalidates.
export function useRunDetail(repo: RepoId, branch: string) {
  return useQuery({
    queryKey: runDetailQueryKey(repo, branch),
    queryFn: async () => {
      const result = await getStudio().getRunDetail(repo, branch);
      if (!result.ok) throw new RunDetailQueryError(result.error);
      return result.value;
    },
  });
}
