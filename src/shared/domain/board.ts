// Board columns and card placement are a presentation concern Studio owns (07 §2 row 26, §7
// "Role-dependent board layout"). Nothing else lists the three columns by hand: a role-dependent
// layout replaces these constants, not the screens that iterate them.
import { BoardColumn } from "./enums/runs/board-columns";
import { BoardItemKind } from "./enums/board/board-item-kinds";
import type { Issue } from "./issue";
import { columnOf } from "./run";
import type { Run } from "./run";

export interface BoardColumnSpec {
  readonly id: BoardColumn;
  readonly title: string;
}

export const BOARD_COLUMNS: readonly BoardColumnSpec[] = Object.freeze([
  Object.freeze({ id: BoardColumn.Todo, title: "To Do" }),
  Object.freeze({ id: BoardColumn.InProgress, title: "In Progress" }),
  Object.freeze({ id: BoardColumn.Done, title: "Done" }),
]);

export type BoardItemId =
  | `${typeof BoardItemKind.Run}:${string}`
  | `${typeof BoardItemKind.Issue}:${number}`;

export type BoardItemRef =
  | { readonly kind: typeof BoardItemKind.Run; readonly branch: string }
  | { readonly kind: typeof BoardItemKind.Issue; readonly number: number };

export function runItemId(branch: string): BoardItemId {
  return `${BoardItemKind.Run}:${branch}`;
}

export function issueItemId(number: number): BoardItemId {
  return `${BoardItemKind.Issue}:${number}`;
}

// Splits at the first `:` only: a branch may itself contain `:` and `/`.
export function parseBoardItemId(id: BoardItemId): BoardItemRef {
  const at = id.indexOf(":");
  const rest = id.slice(at + 1);
  if (id.slice(0, at) === BoardItemKind.Run) {
    return { kind: BoardItemKind.Run, branch: rest };
  }
  return { kind: BoardItemKind.Issue, number: Number(rest) };
}

// An open Issue some run was started from is not a separate card: the run's card stands for it.
// Within a column, run items come first in input order, then Issue items in input order.
export function placeBoardItems(
  runs: Iterable<Run>,
  issues: Iterable<Issue>,
): Record<BoardColumn, BoardItemId[]> {
  const placed = {} as Record<BoardColumn, BoardItemId[]>;
  for (const column of BOARD_COLUMNS) {
    placed[column.id] = [];
  }

  const linkedIssues = new Set<number>();
  for (const run of runs) {
    placed[columnOf(run)].push(runItemId(run.branch));
    if (run.issue !== null) {
      linkedIssues.add(run.issue);
    }
  }

  for (const issue of issues) {
    if (!linkedIssues.has(issue.number)) {
      placed[BoardColumn.Todo].push(issueItemId(issue.number));
    }
  }

  return placed;
}
