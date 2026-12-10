// Source literals are copied from research/architecture-research/03-reactive-data-flow.md §8 `LiveEvent` `status`.
export const LiveSource = {
  Watch: "watch",
  Gh: "gh",
} as const;
export type LiveSource = (typeof LiveSource)[keyof typeof LiveSource];
