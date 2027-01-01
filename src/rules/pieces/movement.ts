import { emptyCell, getPiece, isCapturable, isInsideBoard } from "../board";
import type { Board, PieceRule, Square } from "../types";

export const STRAIGHT_DIRECTIONS: Square[] = [
  { column: 1, row: 0 },
  { column: -1, row: 0 },
  { column: 0, row: 1 },
  { column: 0, row: -1 },
];

export const DIAGONAL_DIRECTIONS: Square[] = [
  { column: 1, row: 1 },
  { column: 1, row: -1 },
  { column: -1, row: 1 },
  { column: -1, row: -1 },
];

export const ALL_DIRECTIONS = [...STRAIGHT_DIRECTIONS, ...DIAGONAL_DIRECTIONS];

/** Casillas a las que se llega desde `from` con un único salto. */
export const getJumpSquares = (from: Square, offsets: Square[]) =>
  offsets
    .map(({ column, row }) => ({ column: from.column + column, row: from.row + row }))
    .filter(isInsideBoard);

/** Avanza en cada dirección hasta chocar con una pieza, cuya casilla se incluye. */
function getSlideSquares(board: Board, from: Square, directions: Square[]) {
  const squares: Square[] = [];

  for (const direction of directions) {
    let square = { column: from.column + direction.column, row: from.row + direction.row };

    while (isInsideBoard(square)) {
      squares.push(square);
      if (getPiece(board, square) !== emptyCell) break;

      square = { column: square.column + direction.column, row: square.row + direction.row };
    }
  }

  return squares;
}

/** Regla de una pieza que se mueve a las mismas casillas que ataca, si están libres o son capturables. */
function createRule(getAttacks: PieceRule["getAttacks"]): PieceRule {
  return {
    getAttacks,
    getMoves: (board, from) =>
      getAttacks(board, from).filter((to) => {
        const target = getPiece(board, to);
        return target === emptyCell || isCapturable(getPiece(board, from), target);
      }),
  };
}

export const createSlidingRule = (directions: Square[]) =>
  createRule((board, from) => getSlideSquares(board, from, directions));

export const createJumpingRule = (offsets: Square[]) =>
  createRule((_board, from) => getJumpSquares(from, offsets));
