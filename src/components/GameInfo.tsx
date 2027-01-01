import MoveHistory from "./MoveHistory";
import RestartButton from "./RestartButton";
import useChessStore from "../utils/globalStates";
import "../styles/GameInfoStyles.css";
import { getEnemyColor } from "../rules";
import type { Color, GameStatus } from "../rules";
import type { PieceStyle } from "../utils/globalStates";

const STATUS_LABELS: Record<GameStatus, string> = {
  playing: "En juego",
  check: "Jaque",
  checkmate: "Jaque mate",
  stalemate: "Tablas",
};

const COLOR_LABELS: Record<Color, string> = {
  W: "Blancas",
  B: "Negras",
};

const PIECE_STYLE_LABELS: Record<PieceStyle, string> = {
  blocks: "Bloques",
  original: "Originales",
};

// Mensaje de dos líneas del pie del terminal
const getPrompt = (status: GameStatus, colorTurn: Color): [string, string] => {
  const player = COLOR_LABELS[colorTurn].toLowerCase();

  switch (status) {
    case "playing":
      return [`Juegan las ${player}`, "Elige una pieza"];
    case "check":
      return [`¡Jaque a las ${player}!`, "Protege a tu rey"];
    case "checkmate":
      return ["Fin de la partida", `Ganan las ${COLOR_LABELS[getEnemyColor(colorTurn)].toLowerCase()}`];
    case "stalemate":
      return ["Fin de la partida", "Rey ahogado: tablas"];
  }
};

function GameInfo() {
  const store = useChessStore();

  const gameState = store((state) => state.gameState);
  const winner = store((state) => state.winner);
  const colorTurn = store((state) => state.colorTurn);
  const round = store((state) => state.round);

  const pieceStyle = store((state) => state.pieceStyle);
  const nextPieceStyle = store((state) => state.nextPieceStyle);

  const [title, detail] = getPrompt(gameState, colorTurn);

  return (
    <section className="terminal" aria-label="Información de la partida">
      <header className="terminal-header">
        <span>Partida</span>
        <span>
          Ronda <span className="info-value">{round}</span>
        </span>
      </header>

      <dl className="terminal-rows">
        <div className="terminal-row">
          <dt>Estado</dt>
          <dd className="info-value">{STATUS_LABELS[gameState]}</dd>
        </div>
        <div className={`terminal-row ${winner ? "" : "terminal-row-active"}`}>
          <dt>Turno</dt>
          <dd className="info-value">{COLOR_LABELS[colorTurn]}</dd>
        </div>
        <div className={`terminal-row ${winner ? "terminal-row-active" : ""}`}>
          <dt>Ganador</dt>
          <dd className="info-value">{winner ? COLOR_LABELS[winner] : "—"}</dd>
        </div>
      </dl>

      <MoveHistory />

      <button type="button" className="terminal-option" onClick={nextPieceStyle}>
        <span>Piezas</span>
        <span>{PIECE_STYLE_LABELS[pieceStyle]} &gt;</span>
      </button>
      <RestartButton />

      <p className="terminal-prompt" aria-live="polite">
        {title}
        <br />
        {detail}
        <span className="terminal-cursor" aria-hidden="true" />
      </p>
    </section>
  );
}

export default GameInfo;
