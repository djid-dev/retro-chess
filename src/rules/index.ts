// Punto de entrada de las reglas: la interfaz solo debe importar desde aquí.
// Nada dentro de rules/ depende de React ni del store.
export { getPieceColor, isSameSquare } from "./board";
export { initialGameState, playMove } from "./game";
export { getLegalMoves } from "./legalMoves";
export type { GameState, GameStatus, Square } from "./types";
