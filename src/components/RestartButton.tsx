import { useEffect, useState } from "react";

import useChessStore from "../utils/globalStates";

// Tiempo (ms) para confirmar antes de que el botón vuelva a su estado normal
const CONFIRM_TIMEOUT = 3000;

function RestartButton() {
  const store = useChessStore();
  const restartGame = store((state) => state.restartGame);
  // Con la partida a medias se pide confirmar, para no perderla por error
  const isInProgress = store(
    ({ history, gameState }) =>
      history.length > 0 && (gameState === "playing" || gameState === "check"),
  );

  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    if (!isConfirming) return;

    const timeout = setTimeout(() => setIsConfirming(false), CONFIRM_TIMEOUT);
    return () => clearTimeout(timeout);
  }, [isConfirming]);

  const handleClick = () => {
    if (isInProgress && !isConfirming) {
      setIsConfirming(true);
      return;
    }

    setIsConfirming(false);
    restartGame();
  };

  return (
    <button
      type="button"
      className={`terminal-option ${isConfirming ? "terminal-option-danger" : ""}`}
      onClick={handleClick}
    >
      <span>{isConfirming ? "¿Seguro?" : "Reiniciar"}</span>
      <span>{isConfirming ? "Pulsa otra vez" : ">"}</span>
    </button>
  );
}

export default RestartButton;
