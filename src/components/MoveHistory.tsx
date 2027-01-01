import { useEffect, useRef } from "react";
import "../styles/MoveHistoryStyles.css";

import useChessStore from "../utils/globalStates";

function MoveHistory() {
  const store = useChessStore();
  const history = store((state) => state.history);
  const listRef = useRef<HTMLOListElement>(null);

  // La última jugada siempre queda a la vista
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [history]);

  // Una fila por turno completo: blancas y negras
  const rounds = history.flatMap((move, index) =>
    index % 2 === 0 ? [[move, history[index + 1]]] : [],
  );

  return (
    // tabIndex permite recorrer la lista con el teclado
    <ol ref={listRef} className="move-history" aria-label="Jugadas" tabIndex={0}>
      {rounds.length === 0 && <li className="move-history-empty">Sin jugadas</li>}

      {rounds.map((moves, round) => (
        <li key={round} className="move-history-round">
          <span>{round + 1}.</span>
          {moves.map(
            (move, side) =>
              move && (
                <span key={side}>
                  <span className={move === history.at(-1) ? "last-move" : undefined}>
                    {move.notation}
                  </span>
                </span>
              ),
          )}
        </li>
      ))}
    </ol>
  );
}

export default MoveHistory;
