import { useEffect } from "react";
import { BOARD_COLUMNS } from "../../../shared/domain/board";
import { useBoardPopulated } from "../../state/board-hooks";
import { markBoardPopulated } from "../../state/perf";
import { BoardColumn } from "./BoardColumn";
import { ConnectionStatus } from "./ConnectionStatus";

// Subscribes to nothing: App mounts `useBoardLive` once, so the detail screen shares it.
export function BoardScreen() {
  const populated = useBoardPopulated();
  // An effect runs after the commit that rendered both snapshots (07 §4.1 step 10).
  useEffect(() => {
    if (populated) {
      markBoardPopulated();
    }
  }, [populated]);
  return (
    <main data-testid="board" className="flex flex-col gap-4 p-4">
      <header className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Board</h1>
        <ConnectionStatus />
      </header>
      <div className="grid grid-flow-col auto-cols-fr gap-4 overflow-x-auto">
        {BOARD_COLUMNS.map((column) => (
          <BoardColumn key={column.id} column={column} />
        ))}
      </div>
    </main>
  );
}
