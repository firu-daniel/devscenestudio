export const BoardItemKind = {
  Run: "run",
  Issue: "issue",
} as const;
export type BoardItemKind = (typeof BoardItemKind)[keyof typeof BoardItemKind];
