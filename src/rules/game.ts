import { getEnemyColor, initialBoard } from "./board";
import { isKingInCheck } from "./check";
import { endingRules } from "./endings";
import { applyMove, hasAnyLegalMove } from "./legalMoves";
import { specialRules } from "./special";
import { initialCastlingRights } from "./special/castling";
import type { Color, GamePosition, GameState, Square } from "./types";

export const initialGameState: GameState = {
  board: initialBoard,
  castlingRights: initialCastlingRights,
  colorTurn: "W",
  round: 0,
  gameState: "playing",
  winner: null,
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

  return {
    ...position,
    ...getOutcome(position, nextTurn),
    colorTurn: nextTurn,
    // Al volver a blancas se completa una ronda
    round: nextTurn === "W" ? state.round + 1 : state.round,
  };
}
