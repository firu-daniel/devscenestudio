// State literals are copied from research/architecture-research/03-reactive-data-flow.md §8 `LiveEvent` `status`;
// `connecting`/`reconnecting` are the watcher lifecycle of its §5.2.
export const ConnectionState = {
  Connecting: "connecting",
  Live: "live",
  Reconnecting: "reconnecting",
  Stale: "stale",
} as const;
export type ConnectionState =
  (typeof ConnectionState)[keyof typeof ConnectionState];
