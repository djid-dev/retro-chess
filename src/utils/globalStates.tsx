import { create } from "zustand";

import { initialGameState, playMove } from "../rules";
import type { GameState, Square } from "../rules";

export type PieceStyle = "blocks" | "original";

const PIECE_STYLES: PieceStyle[] = ["blocks", "original"];

type ChessStoreState = GameState & {
  playMove: (from: Square, to: Square) => void;
  restartGame: () => void;
  // Cambia en cada partida nueva
  gameId: number;

  // Aspecto de las piezas: no forma parte de la partida
  pieceStyle: PieceStyle;
  nextPieceStyle: () => void;
};

const useChessStore = create<ChessStoreState>((set) => ({
  ...initialGameState,
  playMove: (from, to) => set((state) => playMove(state, from, to)),
  restartGame: () => set(({ gameId }) => ({ ...initialGameState, gameId: gameId + 1 })),
  gameId: 0,

  pieceStyle: "blocks",
  nextPieceStyle: () =>
    set(({ pieceStyle }) => ({
      pieceStyle: PIECE_STYLES[(PIECE_STYLES.indexOf(pieceStyle) + 1) % PIECE_STYLES.length],
    })),
}));

function GlobalContext() {
  return useChessStore;
}

export default GlobalContext;
