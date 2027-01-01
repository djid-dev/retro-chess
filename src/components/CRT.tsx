import useChessStore from "../utils/globalStates";
import "../styles/CRTStyles.css";

interface CRTProps {
  children: React.ReactNode;
}

function CRT({ children }: CRTProps) {
  const store = useChessStore();
  const gameState = store((state) => state.gameState);

  return (
    // La clase del estado cambia el color de fósforo de toda la pantalla
    <div className={`crt crt-${gameState}`}>
      {children}

      {/* Capas del monitor, de atrás hacia delante */}
      <div className="crt-overlay crt-scanlines" aria-hidden="true" />
      <div className="crt-overlay crt-beam" aria-hidden="true" />
      <div className="crt-overlay crt-glass" aria-hidden="true" />
    </div>
  );
}

export default CRT;
