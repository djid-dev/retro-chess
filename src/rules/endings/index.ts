import type { EndingRule } from "../types";
import { checkmate } from "./checkmate";
import { stalemate } from "./stalemate";

// Se aplica la primera que se cumpla. Para añadir un final (p. ej. material
// insuficiente): crear su archivo y sumarlo aquí
export const endingRules: EndingRule[] = [checkmate, stalemate];
