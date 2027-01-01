import type { EndingRule } from "../types";

export const checkmate: EndingRule = {
  status: "checkmate",
  isDraw: false,
  applies: ({ inCheck, hasLegalMove }) => inCheck && !hasLegalMove,
};
