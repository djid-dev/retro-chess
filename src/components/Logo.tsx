import type { GameStatus } from "../rules";
import useChessStore from "../utils/globalStates";
import "../styles/LogoStyles.css";

// Letras de 6x7 bloques, como las de las pantallas de arranque antiguas
const LETTERS: Record<string, string[]> = {
  A: [".####.", "##..##", "##..##", "######", "##..##", "##..##", "##..##"],
  B: ["#####.", "##..##", "##..##", "#####.", "##..##", "##..##", "#####."],
  C: [".#####", "##....", "##....", "##....", "##....", "##....", ".#####"],
  E: ["######", "##....", "##....", "#####.", "##....", "##....", "######"],
  H: ["##..##", "##..##", "##..##", "######", "##..##", "##..##", "##..##"],
  J: ["....##", "....##", "....##", "....##", "##..##", "##..##", ".####."],
  L: ["##....", "##....", "##....", "##....", "##....", "##....", "######"],
  M: ["##..##", "######", "######", "##..##", "##..##", "##..##", "##..##"],
  O: [".####.", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."],
  Q: [".####.", "##..##", "##..##", "##..##", "##.#.#", "##..#.", ".###.#"],
  R: ["#####.", "##..##", "##..##", "#####.", "##.##.", "##..##", "##..##"],
  S: [".#####", "##....", "##....", ".####.", "....##", "....##", "#####."],
  T: ["######", "..##..", "..##..", "..##..", "..##..", "..##..", "..##.."],
  U: ["##..##", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."],
};

// Al acabar la partida, el resultado ocupa el sitio del logo
const WORDS: Record<GameStatus, string[]> = {
  playing: ["RETRO", "CHESS"],
  check: ["RETRO", "CHESS"],
  checkmate: ["JAQUE", "MATE"],
  stalemate: ["TABLAS"],
};

const ROWS = 7;
const LETTER_WIDTH = 7; // 6 bloques + 1 de separación
// Las palabras cortas conservan el tamaño de letra de una de cinco
const MIN_WIDTH = 5 * LETTER_WIDTH - 1;
// Cada fila no llega a tocar la siguiente: de ahí salen las franjas
const STRIPE_HEIGHT = 0.72;

// Un rectángulo por cada tramo seguido de bloques encendidos
const getPath = (word: string) =>
  [...word]
    .flatMap((letter, index) =>
      LETTERS[letter].flatMap((row, y) =>
        [...row.matchAll(/#+/g)].map(
          (run) =>
            `M${index * LETTER_WIDTH + run.index} ${y}h${run[0].length}v${STRIPE_HEIGHT}h-${run[0].length}z`,
        ),
      ),
    )
    .join("");

const getViewBox = (word: string) => {
  const wordWidth = word.length * LETTER_WIDTH - 1;
  const width = Math.max(wordWidth, MIN_WIDTH);
  return `${(wordWidth - width) / 2} 0 ${width} ${ROWS}`;
};

function Logo() {
  const store = useChessStore();
  const gameState = store((state) => state.gameState);

  return (
    // El resultado ya se anuncia en el terminal; aquí el título no cambia
    <h1 className={`logo logo-${gameState}`} aria-label="RetroChess">
      {WORDS[gameState].map((word) => (
        <svg key={word} className="logo-word" viewBox={getViewBox(word)} aria-hidden="true">
          <path d={getPath(word)} />
        </svg>
      ))}
    </h1>
  );
}

export default Logo;
