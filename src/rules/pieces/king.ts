import { ALL_DIRECTIONS, createJumpingRule } from "./movement";

// Una casilla en cualquier dirección; el enroque está en special/castling.ts
export const king = createJumpingRule(ALL_DIRECTIONS);
