export const BoardColumn = {
  Todo: "todo",
  InProgress: "inProgress",
  Done: "done",
} as const;
export type BoardColumn = (typeof BoardColumn)[keyof typeof BoardColumn];
