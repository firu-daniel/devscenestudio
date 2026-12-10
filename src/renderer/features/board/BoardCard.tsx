import { memo } from "react";
import type { BoardItemId } from "../../../shared/domain/board";
import { BoardItemKind } from "../../../shared/domain/enums/board/board-item-kinds";
import { useBoardItem } from "../../state/board-hooks";
import type { BoardItem } from "../../state/board-hooks";
import { IssueCard } from "./IssueCard";
import { RunCard } from "./RunCard";

function CardBody({ item }: { item: BoardItem }) {
  switch (item.kind) {
    case BoardItemKind.Run:
      return <RunCard run={item.run} />;
    case BoardItemKind.Issue:
      return <IssueCard issue={item.issue} />;
  }
}

// Memoised by id and contained, so a card re-renders and re-lays-out only when its own entity
// changes (research/architecture-research/04-performance.md §3.1; 07 §4.1 step 6).
export const BoardCard = memo(function BoardCard({ id }: { id: BoardItemId }) {
  const item = useBoardItem(id);
  if (item === undefined) {
    return null;
  }
  return (
    <li
      data-testid="board-card"
      data-card-id={id}
      data-card-kind={item.kind}
      className="[contain:content]"
    >
      <CardBody item={item} />
    </li>
  );
});
