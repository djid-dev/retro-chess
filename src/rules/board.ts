import type { Board, Color, PieceType, Square } from "./types";

export const emptyCell = "●";

// Cada sub-array es una columna (a-h), de la fila 0 (negras) a la 7 (blancas)
export const initialBoard: Board = [
  ["BR", "BP", emptyCell, emptyCell, emptyCell, emptyCell, "WP", "WR"],
  ["BN", "BP", emptyCell, emptyCell, emptyCell, emptyCell, "WP", "WN"],
  ["BB", "BP", emptyCell, emptyCell, emptyCell, emptyCell, "WP", "WB"],
  ["BQ", "BP", emptyCell, emptyCell, emptyCell, emptyCell, "WP", "WQ"],
  ["BK", "BP", emptyCell, emptyCell, emptyCell, emptyCell, "WP", "WK"],
  ["BB", "BP", emptyCell, emptyCell, emptyCell, emptyCell, "WP", "WB"],
  ["BN", "BP", emptyCell, emptyCell, emptyCell, emptyCell, "WP", "WN"],
  ["BR", "BP", emptyCell, emptyCell, emptyCell, emptyCell, "WP", "WR"],
];

export const isInsideBoard = ({ column, row }: Square) =>
  column >= 0 && column <= 7 && row >= 0 && row <= 7;

export const isSameSquare = (a: Square, b: Square) =>
  a.column === b.column && a.row === b.row;

export const getPiece = (board: Board, square: Square) => board[square.column][square.row];

export const getPieceColor = (piece: string): Color | null =>
  piece === emptyCell ? null : (piece[0] as Color);

export const getPieceType = (piece: string) => piece[1] as PieceType;

export const getEnemyColor = (color: Color): Color => (color === "W" ? "B" : "W");

/** true si `target` es una pieza rival capturable por `piece` (nunca el rey). */
export const isCapturable = (piece: string, target: string) =>
  target !== emptyCell &&
  getPieceType(target) !== "K" &&
  getPieceColor(piece) !== getPieceColor(target);

/** Casillas ocupadas por las piezas de `color`. */
export function findPieces(board: Board, color: Color): Square[] {
  return board.flatMap((cells, column) =>
    cells.flatMap((piece, row) => (getPieceColor(piece) === color ? [{ column, row }] : [])),
  );
}

/** Devuelve una copia del tablero con la pieza movida de `from` a `to`. */
export function movePieceOnBoard(board: Board, from: Square, to: Square): Board {
  const newBoard = board.map((cells) => [...cells]);

  newBoard[to.column][to.row] = newBoard[from.column][from.row];
  newBoard[from.column][from.row] = emptyCell;

  return newBoard;
}
