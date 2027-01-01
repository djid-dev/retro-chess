import type { EndingRule } from "../types";

export const stalemate: EndingRule = {
  status: "stalemate",
  isDraw: true,
  applies: ({ inCheck, hasLegalMove }) => !inCheck && !hasLegalMove,
};
