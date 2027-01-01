import {
  emptyCell,
  getEnemyColor,
  getPiece,
  getPieceColor,
  getPieceType,
  isSameSquare,
  movePieceOnBoard,
} from "../board";
import { isKingInCheck, isSquareAttacked } from "../check";
import type { CastlingRights, Color, SpecialRule } from "../types";

const KING_COLUMN = 4;

const homeRow = (color: Color) => (color === "W" ? 7 : 0);

const SIDES = [
  // Enroque corto
  {
    right: "rightRookMoved",
    rookFrom: 7,
    rookTo: 5,
    kingTo: 6,
    mustBeEmpty: [5, 6],
    mustBeSafe: [5, 6],
  },
  // Enroque largo: la columna b debe estar vacía, pero puede estar atacada
  {
    right: "leftRookMoved",
    rookFrom: 0,
    rookTo: 3,
    kingTo: 2,
    mustBeEmpty: [1, 2, 3],
    mustBeSafe: [2, 3],
  },
] as const;

const getMoves: SpecialRule["getMoves"] = ({ board, castlingRights }, from) => {
  const piece = getPiece(board, from);
  const color = getPieceColor(piece);

  if (color === null || getPieceType(piece) !== "K") return [];

  const row = homeRow(color);
  const rights = castlingRights[color];

  if (rights.kingMoved || !isSameSquare(from, { column: KING_COLUMN, row })) return [];
  if (isKingInCheck(board, color)) return [];

  return SIDES.filter(
    (side) =>
      !rights[side.right] &&
      board[side.rookFrom][row] === `${color}R` &&
      side.mustBeEmpty.every((column) => board[column][row] === emptyCell) &&
      side.mustBeSafe.every(
        (column) => !isSquareAttacked(board, { column, row }, getEnemyColor(color)),
      ),
  ).map((side) => ({ column: side.kingTo, row }));
};

// El rey solo avanza dos columnas de golpe cuando se enroca
const matches: SpecialRule["matches"] = ({ board }, from, to) =>
  getPieceType(getPiece(board, from)) === "K" && Math.abs(to.column - from.column) === 2;

const apply: SpecialRule["apply"] = (board, from, to) => {
  const boardWithKing = movePieceOnBoard(board, from, to);
  const side = SIDES.find(({ kingTo }) => kingTo === to.column);

  if (!side) return boardWithKing;

  return movePieceOnBoard(
    boardWithKing,
    { column: side.rookFrom, row: from.row },
    { column: side.rookTo, row: from.row },
  );
};

const getNotation: SpecialRule["getNotation"] = (from, to) =>
  to.column > from.column ? "0-0" : "0-0-0";

// Se pierde el derecho si se mueve el rey, o si la torre sale de su esquina o la capturan en ella
const afterMove: SpecialRule["afterMove"] = ({ board, castlingRights }, from, to) => {
  const movedPiece = getPiece(board, from);

  const updateSide = (color: Color) => {
    const rights = castlingRights[color];
    const touchesCorner = (column: number) =>
      [from, to].some((square) => isSameSquare(square, { column, row: homeRow(color) }));

    return {
      kingMoved: rights.kingMoved || movedPiece === `${color}K`,
      leftRookMoved: rights.leftRookMoved || touchesCorner(0),
      rightRookMoved: rights.rightRookMoved || touchesCorner(7),
    };
  };

  return { castlingRights: { W: updateSide("W"), B: updateSide("B") } };
};

const initialSide = { kingMoved: false, leftRookMoved: false, rightRookMoved: false };

export const initialCastlingRights: CastlingRights = { W: initialSide, B: initialSide };

export const castling: SpecialRule = { getMoves, matches, apply, getNotation, afterMove };
