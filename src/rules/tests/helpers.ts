import { emptyCell } from "../board";
import { initialGameState, playMove } from "../game";
import { getLegalMoves } from "../legalMoves";
import type { Board, GameState, Square } from "../types";

const COLUMNS = "abcdefgh";

/** "e4" -> { column: 4, row: 4 } */
export const sq = (name: string): Square => ({
  column: COLUMNS.indexOf(name[0]),
  row: 8 - Number(name[1]),
});

const toName = ({ column, row }: Square) => `${COLUMNS[column]}${8 - row}`;

/** Tablero vacío salvo las piezas indicadas: { e1: "WK", a8: "BR" } */
export function createBoard(pieces: Record<string, string>): Board {
  const board = Array.from({ length: 8 }, () => Array<string>(8).fill(emptyCell));

  for (const [name, piece] of Object.entries(pieces)) {
    const { column, row } = sq(name);
    board[column][row] = piece;
  }

  return board;
}

export const createState = (
  pieces: Record<string, string>,
  overrides: Partial<GameState> = {},
): GameState => ({ ...initialGameState, board: createBoard(pieces), ...overrides });

export const pieceAt = (state: GameState, name: string) => {
  const { column, row } = sq(name);
  return state.board[column][row];
};

/** Nombres ordenados, para comparar sin depender del orden de cálculo. */
export const names = (squares: Square[]) => squares.map(toName).sort();

export const legalMoves = (state: GameState, from: string) =>
  names(getLegalMoves(state, sq(from)));

/** Juega una secuencia como "e2e4 e7e5" y falla si alguna jugada no es legal. */
export function play(state: GameState, moves: string): GameState {
  return moves.split(" ").reduce((current, move) => {
    const from = move.slice(0, 2);
    const to = move.slice(2);

    if (pieceAt(current, from)[0] !== current.colorTurn || !legalMoves(current, from).includes(to)) {
      throw new Error(`Jugada ilegal en el test: ${move}`);
    }

    return playMove(current, sq(from), sq(to));
  }, state);
}
