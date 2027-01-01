import { emptyCell, getPiece, getPieceColor, isCapturable, isInsideBoard } from "../board";
import type { Board, PieceRule, Square } from "../types";
import { getJumpSquares } from "./movement";

const isWhite = (board: Board, from: Square) => getPieceColor(getPiece(board, from)) === "W";

const getDirection = (board: Board, from: Square) => (isWhite(board, from) ? -1 : 1);

function getAdvances(board: Board, from: Square): Square[] {
  const direction = getDirection(board, from);
  const startRow = isWhite(board, from) ? 6 : 1;
  const isFree = (square: Square) =>
    isInsideBoard(square) && getPiece(board, square) === emptyCell;

  const oneStep = { column: from.column, row: from.row + direction };
  if (!isFree(oneStep)) return [];

  // El avance doble solo se permite desde la fila inicial
  const twoSteps = { column: from.column, row: from.row + direction * 2 };
  return from.row === startRow && isFree(twoSteps) ? [oneStep, twoSteps] : [oneStep];
}

const getAttacks: PieceRule["getAttacks"] = (board, from) => {
  const direction = getDirection(board, from);

  return getJumpSquares(from, [
    { column: -1, row: direction },
    { column: 1, row: direction },
  ]);
};

// A diferencia del resto de piezas, avanza y captura por casillas distintas
export const pawn: PieceRule = {
  getAttacks,
  getMoves: (board, from) => [
    ...getAdvances(board, from),
    ...getAttacks(board, from).filter((to) =>
      isCapturable(getPiece(board, from), getPiece(board, to)),
    ),
  ],
};
