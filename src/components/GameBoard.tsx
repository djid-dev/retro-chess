import { useEffect, useRef, useState } from "react";
import "../styles/GameBoardStyles.css";
import Cell from "./Cell";
import Piece from "./Piece";

import { getLegalMoves, getPieceColor, isSameSquare } from "../rules";
import type { Square } from "../rules";

import useChessStore from "../utils/globalStates";

const rowLabels = ["a", "b", "c", "d", "e", "f", "g", "h"];

// Distancia mínima (px) que debe moverse el puntero antes de considerar que
// el usuario está arrastrando la pieza en vez de simplemente haciendo click
const DRAG_START_THRESHOLD = 4;

function GameBoard() {
  const chessStore = useChessStore();

  const board = chessStore((state) => state.board);
  const colorTurn = chessStore((state) => state.colorTurn);
  const gameState = chessStore((state) => state.gameState);
  const castlingRights = chessStore((state) => state.castlingRights);
  const playMove = chessStore((state) => state.playMove);

  // Estados para el manejo de la selección de celdas
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [availableMoves, setAvailableMoves] = useState<Square[]>([]);

  const clearSelection = () => {
    setSelectedSquare(null);
    setAvailableMoves([]);
  };
  // -----------------------------------------

  // Pieza que se está arrastrando visualmente (se "despega" de su casilla y
  // sigue al cursor mediante el elemento fantasma de más abajo)
  const [draggingPiece, setDraggingPiece] = useState<{ column: number; row: number; cell: string } | null>(null);
  const ghostRef = useRef<HTMLDivElement>(null);

  // Un click que sucede justo después de soltar un arrastre real no debe
  // volver a procesarse como si fuera un click independiente
  const suppressNextClickRef = useRef(false);

  // Corta el arrastre en curso si el tablero se desmonta (al reiniciar)
  const stopDraggingRef = useRef<(() => void) | null>(null);
  useEffect(() => () => stopDraggingRef.current?.(), []);

  const positionGhost = (x: number, y: number) => {
    if (ghostRef.current) {
      ghostRef.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(1.1)`;
    }
  };
  // -----------------------------------------

  const isAvailable = (moves: Square[], square: Square) =>
    moves.some((move) => isSameSquare(move, square));

  // Rey atacado, tanto en jaque como en jaque mate
  const kingInCheck =
    gameState === "check" || gameState === "checkmate" ? `${colorTurn}K` : null;

  const isOwnPiece = (piece: string) => getPieceColor(piece) === colorTurn;

  const selectPiece = (square: Square, legalMoves: Square[]) => {
    setSelectedSquare(square);
    setAvailableMoves(legalMoves);
  };

  const movePiece = (from: Square, to: Square) => {
    playMove(from, to);
    clearSelection();
  };

  const handleCellClick = (column: number, row: number) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }

    const clickedSquare: Square = { column, row };

    // Click sobre la pieza ya seleccionada: la deselecciona
    if (selectedSquare && isSameSquare(clickedSquare, selectedSquare)) {
      clearSelection();
      return;
    }

    // Click sobre una pieza propia: la selecciona (o cambia la selección)
    if (isOwnPiece(board[column][row])) {
      selectPiece(clickedSquare, getLegalMoves({ board, castlingRights }, clickedSquare));
      return;
    }

    // Sin pieza seleccionada o con un destino no permitido, el click no hace nada
    if (!selectedSquare || !isAvailable(availableMoves, clickedSquare)) return;

    movePiece(selectedSquare, clickedSquare);
  };

  // Empieza a "levantar" una pieza propia con el puntero. Mientras el
  // movimiento del puntero se mantenga por debajo del umbral se trata como
  // un click normal (lo maneja handleCellClick); al superarlo, la pieza se
  // despega de su casilla y sigue al cursor hasta que se suelta.
  const handlePiecePointerDown = (column: number, row: number, event: React.PointerEvent) => {
    // Al soltar en otra casilla, el navegador no envía el click a ninguna
    // <Cell>; se reinicia aquí para no ignorar el siguiente click real
    suppressNextClickRef.current = false;

    // Solo el botón principal del ratón o el primer dedo
    if (!event.isPrimary || event.button !== 0) return;

    const piece = board[column][row];

    if (!isOwnPiece(piece)) return;

    const from: Square = { column, row };
    const legalMoves = getLegalMoves({ board, castlingRights }, from);

    const pointerId = event.pointerId;
    const startX = event.clientX;
    const startY = event.clientY;
    let isDragging = false;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return;

      if (!isDragging) {
        const distance = Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY);
        if (distance < DRAG_START_THRESHOLD) return;

        isDragging = true;
        selectPiece(from, legalMoves);
        setDraggingPiece({ column, row, cell: piece });
        document.body.style.cursor = "grabbing";
      }

      positionGhost(moveEvent.clientX, moveEvent.clientY);
    };

    const stopDragging = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
      stopDraggingRef.current = null;

      if (!isDragging) return;

      document.body.style.cursor = "";
      setDraggingPiece(null);
    };

    // El navegador interrumpió el gesto: la pieza vuelve a su casilla
    const handlePointerCancel = (cancelEvent: PointerEvent) => {
      if (cancelEvent.pointerId !== pointerId) return;

      stopDragging();
      if (isDragging) clearSelection();
    };

    const handlePointerUp = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== pointerId) return;

      stopDragging();
      if (!isDragging) return;

      suppressNextClickRef.current = true;

      const dropSquare = document
        .elementFromPoint(upEvent.clientX, upEvent.clientY)
        ?.closest<HTMLElement>("[data-column][data-row]");

      if (dropSquare) {
        const to: Square = {
          column: Number(dropSquare.dataset.column),
          row: Number(dropSquare.dataset.row),
        };

        if (isAvailable(legalMoves, to)) movePiece(from, to);
      }
    };

    stopDraggingRef.current = stopDragging;
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerCancel);
  };

  return (
    <div className="game-container">
      <div className="board-container">
        <ul className="row-index">
          {board.map((_, columnIndex) => (
            <li key={`column-${columnIndex}`}>{-1 * (columnIndex - 8)}</li>
          ))}
        </ul>

        <div className="game-board">
          {board.map((column, columnIndex) => (
            <ul className="column" key={`column-${columnIndex}`}>
              {column.map((cell, rowIndex) => {
                const square: Square = { column: columnIndex, row: rowIndex };
                const isActive =
                  selectedSquare !== null && isSameSquare(selectedSquare, square);
                const isAvailableMove = isAvailable(availableMoves, square);

                const isBeingDragged =
                  draggingPiece?.column === columnIndex && draggingPiece?.row === rowIndex;

                return (
                  <Cell
                    key={`cell-${columnIndex}-${rowIndex}`}
                    cell={cell}
                    columnIndex={columnIndex}
                    rowIndex={rowIndex}
                    isActive={isActive}
                    isAvailableMove={isAvailableMove}
                    isBeingDragged={isBeingDragged}
                    isInCheck={cell === kingInCheck}
                    setActiveCell={handleCellClick}
                    onPiecePointerDown={handlePiecePointerDown}
                  />
                );
              })}
            </ul>
          ))}
        </div>
      </div>

      <ul className="column-index">
        {rowLabels.map((row, rowIndex) => (
          <li key={`column-${rowIndex}`}>{row}</li>
        ))}
      </ul>

      {/* Pieza "fantasma" que sigue al cursor mientras se arrastra; se mantiene
          siempre montada (oculta por CSS) para que el ref esté listo desde el
          primer movimiento del puntero */}
      <div ref={ghostRef} className={`drag-ghost ${draggingPiece ? "active" : ""}`}>
        {draggingPiece && <Piece cell={draggingPiece.cell} />}
      </div>
    </div>
  );
}

export default GameBoard;
