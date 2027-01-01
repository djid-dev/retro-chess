import { findPieces, getEnemyColor, getPiece, getPieceColor, initialBoard } from "./board";
import { isKingInCheck } from "./check";
import { endingRules } from "./endings";
import { applyMove, hasAnyLegalMove } from "./legalMoves";
import { getNotation } from "./notation";
import { specialRules } from "./special";
import { initialCastlingRights } from "./special/castling";
import type { Board, Color, GamePosition, GameState, Square } from "./types";

export const initialGameState: GameState = {
  board: initialBoard,
  castlingRights: initialCastlingRights,
  colorTurn: "W",
  round: 1,
  gameState: "playing",
  winner: null,
  history: [],
};

/** Estado y ganador de la partida cuando le toca mover a `colorToMove`. */
function getOutcome(
  position: GamePosition,
  colorToMove: Color,
): Pick<GameState, "gameState" | "winner"> {
  const inCheck = isKingInCheck(position.board, colorToMove);
  const hasLegalMove = hasAnyLegalMove(position, colorToMove);

  const ending = endingRules.find((rule) =>
    rule.applies({ position, colorToMove, inCheck, hasLegalMove }),
  );

  if (ending) {
    return {
      gameState: ending.status,
      winner: ending.isDraw ? null : getEnemyColor(colorToMove),
    };
  }

  return { gameState: inCheck ? "check" : "playing", winner: null };
}

/** Pieza de `color` que desaparece entre los dos tableros, esté o no en el destino. */
function getCapturedPiece(before: Board, after: Board, color: Color) {
  const square = findPieces(before, color).find(
    (square) => getPieceColor(getPiece(after, square)) !== color,
  );

  return square ? getPiece(before, square) : null;
}

/** Estado de la partida tras una jugada. Asume que es legal (ver getLegalMoves). */
export function playMove(state: GameState, from: Square, to: Square): GameState {
  const position: GamePosition = {
    board: applyMove(state, from, to),
    castlingRights: state.castlingRights,
  };

  for (const rule of specialRules) {
    Object.assign(position, rule.afterMove?.(state, from, to));
  }

  const nextTurn = getEnemyColor(state.colorTurn);

  const outcome = getOutcome(position, nextTurn);
  const isOver = endingRules.some((rule) => rule.status === outcome.gameState);
  const captured = getCapturedPiece(state.board, position.board, nextTurn);

  return {
    ...position,
    ...outcome,
    colorTurn: nextTurn,
    // Al volver a blancas empieza otra ronda, salvo que la partida haya terminado
    round: nextTurn === "W" && !isOver ? state.round + 1 : state.round,
    history: [
      ...state.history,
      {
        from,
        to,
        piece: getPiece(state.board, from),
        captured,
        notation: getNotation(state, from, to, captured !== null, outcome.gameState),
      },
    ],
  };
}
