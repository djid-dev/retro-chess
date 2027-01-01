import type { SpecialRule } from "../types";
import { castling } from "./castling";

// Para añadir una jugada especial (p. ej. captura al paso): crear su archivo y sumarla aquí
export const specialRules: SpecialRule[] = [castling];
