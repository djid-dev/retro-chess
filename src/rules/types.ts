export type Color = "W" | "B";

export type PieceType = "P" | "R" | "N" | "B" | "Q" | "K";

export type Square = {
  column: number;
  row: number;
};

// board[column][row]: cada casilla es color + tipo ("WK") o emptyCell
export type Board = string[][];

type SideCastlingRights = {
  kingMoved: boolean;
  leftRookMoved: boolean;
  rightRookMoved: boolean;
};

export type CastlingRights = Record<Color, SideCastlingRights>;

export type GameStatus = "playing" | "check" | "checkmate" | "stalemate";

// Lo que una regla necesita saber para calcular movimientos
export type GamePosition = {
  board: Board;
  castlingRights: CastlingRights;
};

export type MoveRecord = {
  from: Square;
  to: Square;
  piece: string;
  captured: string | null;
  // Notación algebraica ("Cf3", "exd5", "0-0")
  notation: string;
};

export type GameState = GamePosition & {
  colorTurn: Color;
  round: number;
  gameState: GameStatus;
  winner: Color | null;
  history: MoveRecord[];
};

// Contrato de cada pieza (carpeta pieces/)
export type PieceRule = {
  // Destinos normales, sin comprobar si el propio rey queda en jaque
  getMoves: (board: Board, from: Square) => Square[];
  // Casillas amenazadas, estén ocupadas o no; se usa para detectar jaques
  getAttacks: (board: Board, from: Square) => Square[];
};

// Contrato de las jugadas que no son "mover una pieza de A a B" (carpeta special/)
export type SpecialRule = {
  getMoves: (position: GamePosition, from: Square) => Square[];
  // Indica si la jugada corresponde a esta regla
  matches: (position: GamePosition, from: Square, to: Square) => boolean;
  apply: (board: Board, from: Square, to: Square) => Board;
  // Cómo se escribe la jugada, si no sigue la notación normal
  getNotation?: (from: Square, to: Square) => string;
  // Datos que la regla debe actualizar tras cualquier jugada, sea suya o no
  afterMove?: (position: GamePosition, from: Square, to: Square) => Partial<GamePosition>;
};

export type EndingSituation = {
  position: GamePosition;
  colorToMove: Color;
  inCheck: boolean;
  hasLegalMove: boolean;
};

// Contrato de los finales de partida (carpeta endings/)
export type EndingRule = {
  status: GameStatus;
  isDraw: boolean;
  applies: (situation: EndingSituation) => boolean;
};
