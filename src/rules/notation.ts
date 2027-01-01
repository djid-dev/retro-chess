import { findPieces, getPiece, getPieceColor, getPieceType, isSameSquare } from "./board";
import { findSpecialRule, getLegalMoves } from "./legalMoves";
import type { GamePosition, GameStatus, PieceType, Square } from "./types";

// Iniciales en español; el peón no lleva
const PIECE_LETTERS: Record<PieceType, string> = { P: "", R: "T", N: "C", B: "A", Q: "D", K: "R" };

const STATUS_SUFFIXES: Partial<Record<GameStatus, string>> = { check: "+", checkmate: "#" };

const columnName = ({ column }: Square) => "abcdefgh"[column];
const rowName = ({ row }: Square) => String(8 - row);

/** Columna, fila o ambas, si otra pieza igual también podía ir a `to`. */
function getDisambiguation(position: GamePosition, from: Square, to: Square) {
  const piece = getPiece(position.board, from);
  const color = getPieceColor(piece);

  if (color === null) return "";

  const rivals = findPieces(position.board, color).filter(
    (square) =>
      getPiece(position.board, square) === piece &&
      !isSameSquare(square, from) &&
      getLegalMoves(position, square).some((move) => isSameSquare(move, to)),
  );

  if (rivals.length === 0) return "";
  if (rivals.every(({ column }) => column !== from.column)) return columnName(from);
  if (rivals.every(({ row }) => row !== from.row)) return rowName(from);
  return columnName(from) + rowName(from);
}

/** Notación algebraica de una jugada, a partir de la posición anterior a ella. */
export function getNotation(
  position: GamePosition,
  from: Square,
  to: Square,
  isCapture: boolean,
  status: GameStatus,
) {
  const suffix = STATUS_SUFFIXES[status] ?? "";
  const special = findSpecialRule(position, from, to)?.getNotation?.(from, to);

  if (special) return special + suffix;

  const type = getPieceType(getPiece(position.board, from));
  const pawnOrigin = isCapture ? columnName(from) : "";
  const origin = type === "P" ? pawnOrigin : getDisambiguation(position, from, to);

  return `${PIECE_LETTERS[type]}${origin}${isCapture ? "x" : ""}${columnName(to)}${rowName(to)}${suffix}`;
}
