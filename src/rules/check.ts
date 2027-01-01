import { findPieces, getEnemyColor, getPiece, getPieceType, isSameSquare } from "./board";
import { pieceRules } from "./pieces";
import type { Board, Color, Square } from "./types";

/** true si alguna pieza de `attacker` amenaza la casilla. */
export function isSquareAttacked(board: Board, square: Square, attacker: Color) {
  return findPieces(board, attacker).some((from) =>
    pieceRules[getPieceType(getPiece(board, from))]
      .getAttacks(board, from)
      .some((attacked) => isSameSquare(attacked, square)),
  );
}

export function isKingInCheck(board: Board, color: Color) {
  const king = findPieces(board, color).find(
    (square) => getPieceType(getPiece(board, square)) === "K",
  );

  return king !== undefined && isSquareAttacked(board, king, getEnemyColor(color));
}
