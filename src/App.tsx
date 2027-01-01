import CRT from "./components/CRT";
import GameBoard from "./components/GameBoard";
import GameInfo from "./components/GameInfo";
import Logo from "./components/Logo";
import useChessStore from "./utils/globalStates";

function App() {
  const store = useChessStore();
  const gameId = store((state) => state.gameId);

  return (
    <CRT>
      {/* La key descarta la selección y el arrastre de la partida anterior */}
      <GameBoard key={gameId} />
      <div className="side-panel">
        <Logo />
        <GameInfo />
      </div>
    </CRT>
  );
}

export default App;
