import { findPieces, getPiece, getPieceColor, getPieceType, movePieceOnBoard } from "./board";
import { isKingInCheck } from "./check";
import { pieceRules } from "./pieces";
import { specialRules } from "./special";
import type { Board, Color, GamePosition, Square } from "./types";

/** Regla especial a la que corresponde la jugada, si la hay. */
export const findSpecialRule = (position: GamePosition, from: Square, to: Square) =>
  specialRules.find((rule) => rule.matches(position, from, to));

/** Tablero resultante de una jugada, ya sea normal o especial. */
export function applyMove(position: GamePosition, from: Square, to: Square): Board {
  const special = findSpecialRule(position, from, to);

  return special
    ? special.apply(position.board, from, to)
    : movePieceOnBoard(position.board, from, to);
}

/** Destinos legales de una pieza: los que no dejan a su propio rey en jaque. */
export function getLegalMoves(position: GamePosition, from: Square): Square[] {
  const piece = getPiece(position.board, from);
  const color = getPieceColor(piece);

  if (color === null) return [];

  const moves = [
    ...pieceRules[getPieceType(piece)].getMoves(position.board, from),
    ...specialRules.flatMap((rule) => rule.getMoves(position, from)),
  ];

  return moves.filter((to) => !isKingInCheck(applyMove(position, from, to), color));
}

export function hasAnyLegalMove(position: GamePosition, color: Color) {
  return findPieces(position.board, color).some(
    (from) => getLegalMoves(position, from).length > 0,
  );
}
