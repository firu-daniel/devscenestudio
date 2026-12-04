// Kind literals are copied from research/architecture-research/03-reactive-data-flow.md §8 `LiveEvent`.
export const LiveEventKind = {
  Snapshot: "snapshot",
  Upsert: "upsert",
  Remove: "remove",
  Status: "status",
} as const;
export type LiveEventKind = (typeof LiveEventKind)[keyof typeof LiveEventKind];
