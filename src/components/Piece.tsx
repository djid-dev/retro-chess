import { getPieceColor, getPieceType } from "../rules";
import type { PieceType } from "../rules";
import useChessStore from "../utils/globalStates";
import RetroPiece from "./RetroPiece";

// Vite resuelve estas rutas al compilar, así las imágenes también se incluyen
// en el build de producción. Clave: ruta del archivo; valor: URL final
const pieceImages = import.meta.glob<string>("../assets/pieces/*.png", {
  eager: true,
  import: "default",
});

const PIECE_NAMES: Record<PieceType, string> = {
  P: "Peón",
  R: "Torre",
  N: "Caballo",
  B: "Alfil",
  Q: "Dama",
  K: "Rey",
};

interface PieceProps {
  cell: string;
}

function Piece({ cell }: PieceProps) {
  const store = useChessStore();
  const pieceStyle = store((state) => state.pieceStyle);

  const color = getPieceColor(cell);
  if (color === null) return null;

  const label = `${PIECE_NAMES[getPieceType(cell)]} de las ${color === "W" ? "blancas" : "negras"}`;

  return (
    <span className={`piece ${color === "W" ? "white-piece" : "black-piece"}`}>
      {pieceStyle === "original" ? (
        // draggable=false evita que el navegador arrastre la imagen por su cuenta;
        // el arrastre de la pieza lo controla la casilla (<Cell>) que la contiene
        <img src={pieceImages[`../assets/pieces/${cell}.png`]} alt={label} draggable={false} />
      ) : (
        <RetroPiece cell={cell} label={label} />
      )}
    </span>
  );
}

export default Piece;
