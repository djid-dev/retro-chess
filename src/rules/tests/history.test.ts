import { describe, expect, it } from "vitest";

import { initialGameState } from "../game";
import type { GameState } from "../types";
import { createState, play, sq } from "./helpers";

const notations = (state: GameState) => state.history.map((move) => move.notation);

describe("historial", () => {
  it("empieza vacío y guarda origen, destino, pieza y captura", () => {
    expect(initialGameState.history).toEqual([]);

    expect(play(initialGameState, "e2e4 d7d5 e4d5").history).toEqual([
      { from: sq("e2"), to: sq("e4"), piece: "WP", captured: null, notation: "e4" },
      { from: sq("d7"), to: sq("d5"), piece: "BP", captured: null, notation: "d5" },
      { from: sq("e4"), to: sq("d5"), piece: "WP", captured: "BP", notation: "exd5" },
    ]);
  });
});

describe("notación", () => {
  it("marca capturas, jaque y mate", () => {
    const mate = play(initialGameState, "e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7");
    expect(notations(mate)).toEqual(["e4", "e5", "Ac4", "Cc6", "Dh5", "Cf6", "Dxf7#"]);

    expect(notations(play(initialGameState, "e2e4 f7f6 d1h5")).at(-1)).toBe("Dh5+");
  });

  it("escribe los dos enroques", () => {
    const state = createState({ e1: "WK", h1: "WR", e8: "BK", a8: "BR", a2: "WP", h7: "BP" });
    const castled = play(state, "e1g1 e8c8");

    expect(notations(castled)).toEqual(["0-0", "0-0-0"]);
    expect(castled.history.map((move) => move.captured)).toEqual([null, null]);
  });

  it.each([
    ["por columna", { b1: "WN", f3: "WN" }, "b1d2", "Cbd2"],
    ["por fila", { a1: "WR", a5: "WR" }, "a1a3", "T1a3"],
    ["por ambas", { a1: "WQ", a5: "WQ", e1: "WQ" }, "a1c3", "Da1c3"],
  ])("distingue %s dos piezas que van a la misma casilla", (_, pieces, move, expected) => {
    const state = createState({ ...pieces, h1: "WK", h8: "BK", g7: "BP", h7: "BP", g8: "BR" });
    expect(notations(play(state, move))).toEqual([expected]);
  });

  it("no distingue si la otra pieza está clavada", () => {
    const state = createState({ e1: "WK", e2: "WN", b1: "WN", e8: "BR", h8: "BK" });
    expect(notations(play(state, "b1c3"))).toEqual(["Cc3"]);
  });
});
