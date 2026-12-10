import { describeVersions } from "../../shared/domain/versions";
import type { RuntimeVersions } from "../../shared/domain/versions";

export function VersionsFooter({ versions }: { versions: RuntimeVersions }) {
  return (
    <footer className="px-4 py-2 text-center text-xs opacity-70">
      <p data-testid="versions">{describeVersions(versions)}</p>
    </footer>
  );
}
