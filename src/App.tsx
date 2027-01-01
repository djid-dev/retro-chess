import CRT from "./components/CRT";
import GameBoard from "./components/GameBoard";
import GameInfo from "./components/GameInfo";
import Logo from "./components/Logo";

function App() {
  return (
    <CRT>
      <GameBoard />
      <div className="side-panel">
        <Logo />
        <GameInfo />
      </div>
    </CRT>
  );
}

export default App;
