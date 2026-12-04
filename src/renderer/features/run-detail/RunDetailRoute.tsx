import { useParams } from "react-router";
import type { RepoId } from "../../../shared/domain/repo";
import { RunDetailErrorState, RunDetailScreen } from "./RunDetailScreen";

// `useParams` already returns the decoded segment: decoding it again corrupts a branch holding `%`.
export function RunDetailRoute({ repo }: { repo: RepoId }) {
  const { branch } = useParams();
  if (!branch) {
    return <RunDetailErrorState message="No run branch in the URL." />;
  }
  return <RunDetailScreen repo={repo} branch={branch} />;
}
