import type { PieceRule, PieceType } from "../types";
import { bishop } from "./bishop";
import { king } from "./king";
import { knight } from "./knight";
import { pawn } from "./pawn";
import { queen } from "./queen";
import { rook } from "./rook";

export const pieceRules: Record<PieceType, PieceRule> = {
  P: pawn,
  R: rook,
  N: knight,
  B: bishop,
  Q: queen,
  K: king,
};
