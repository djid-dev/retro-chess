import { retroPieces } from "../assets/pieces/retroPieces";

// Medidas de cada cuadrícula dentro del dibujo original de 64x64
const LEFT = 15;
const BLOCK = { width: 2, height: 3 };
// Los bloques no llegan a tocar la fila siguiente, igual que en el logo
const STRIPE_HEIGHT = 2.2;

const TONES = ["1", "2", "3", "4", "5"];

/** Une en un solo trazo los tramos de bloques que cumplen `pattern`. */
const getPath = (blocks: string[], pattern: RegExp, height: number) =>
  blocks
    .flatMap((row, y) =>
      [...row.matchAll(pattern)].map((run) => {
        const width = run[0].length * BLOCK.width;
        return `M${LEFT + run.index * BLOCK.width} ${y * BLOCK.height}h${width}v${height}h-${width}z`;
      }),
    )
    .join("");

// Los trazos no cambian nunca: se calculan una vez al cargar
const shapes = Object.fromEntries(
  Object.entries(retroPieces).map(([cell, blocks]) => [
    cell,
    {
      silhouette: getPath(blocks, /[1-5]+/g, BLOCK.height),
      tones: TONES.map((tone) => getPath(blocks, new RegExp(`${tone}+`, "g"), STRIPE_HEIGHT)),
    },
  ]),
);

interface RetroPieceProps {
  cell: string;
  label: string;
}

function RetroPiece({ cell, label }: RetroPieceProps) {
  const { silhouette, tones } = shapes[cell];

  return (
    <svg className="retro-piece" viewBox="0 0 64 64" role="img" aria-label={label}>
      <path className="retro-piece-silhouette" d={silhouette} />
      <path className="retro-piece-rim" d={silhouette} />
      {tones.map((path, index) => (
        <path key={TONES[index]} className={`tone-${TONES[index]}`} d={path} />
      ))}
    </svg>
  );
}

export default RetroPiece;
