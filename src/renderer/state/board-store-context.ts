import { createContext, useContext } from "react";
import type { BoardStore } from "./board-store";

// App provides it; React 19 renders `<BoardStoreContext value={store}>` directly.
export const BoardStoreContext = createContext<BoardStore | null>(null);

export function useBoardStoreApi(): BoardStore {
  const store = useContext(BoardStoreContext);
  if (store === null) {
    throw new Error(
      "BoardStoreContext is missing: App provides the board store.",
    );
  }
  return store;
}
