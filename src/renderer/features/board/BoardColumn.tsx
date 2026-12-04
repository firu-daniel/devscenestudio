import type { BoardColumnSpec } from "../../../shared/domain/board";
import { useColumn } from "../../state/board-hooks";
import { BoardCard } from "./BoardCard";

// Not virtualised: 07 §7 puts the need above ≈ 2,000 cards.
export function BoardColumn({ column }: { column: BoardColumnSpec }) {
  const ids = useColumn(column.id);
  return (
    <section
      data-testid={`board-column-${column.id}`}
      className="flex min-w-64 flex-1 flex-col gap-2"
    >
      <h2 className="font-semibold">
        {column.title}{" "}
        <span data-testid="board-column-count" className="opacity-60">
          {ids.length}
        </span>
      </h2>
      <ul className="flex flex-col gap-2">
        {ids.map((id) => (
          <BoardCard key={id} id={id} />
        ))}
      </ul>
    </section>
  );
}
