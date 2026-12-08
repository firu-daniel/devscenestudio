import { ConnectionState } from "../../../shared/domain/enums/live/connection-states";
import { LiveSource } from "../../../shared/domain/enums/live/live-sources";
import { useConnectionStatus } from "../../state/board-hooks";

const UNKNOWN = "unknown";

function tone(state: ConnectionState | undefined): string {
  switch (state) {
    case ConnectionState.Live:
      return "bg-green-500";
    case ConnectionState.Reconnecting:
    case ConnectionState.Stale:
      return "bg-amber-500";
    case ConnectionState.Connecting:
    case undefined:
      return "bg-gray-400";
  }
}

export function ConnectionStatus() {
  const connection = useConnectionStatus();
  return (
    <ul data-testid="connection-status" className="flex gap-4 text-sm">
      {Object.values(LiveSource).map((source) => {
        const status = connection[source];
        return (
          <li
            key={source}
            data-testid={`connection-status-${source}`}
            data-state={status?.state ?? UNKNOWN}
            className="flex items-center gap-1"
          >
            <span
              aria-hidden="true"
              className={`inline-block size-2 rounded-full ${tone(status?.state)}`}
            />
            <span className="font-medium">{source}</span>
            <span>{status?.state ?? UNKNOWN}</span>
            {status !== null && (
              <time dateTime={status.since} className="opacity-60">
                {status.since}
              </time>
            )}
          </li>
        );
      })}
    </ul>
  );
}
