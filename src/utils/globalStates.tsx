import { create } from "zustand";

import { initialGameState, playMove } from "../rules";
import type { GameState, Square } from "../rules";

type ChessStoreState = GameState & {
  playMove: (from: Square, to: Square) => void;
};

const useChessStore = create<ChessStoreState>((set) => ({
  ...initialGameState,
  playMove: (from, to) => set((state) => playMove(state, from, to)),
}));

function GlobalContext() {
  return useChessStore;
}

export default GlobalContext;
