import { describe, expect, it } from "vitest";

import { pieceRules } from "../pieces";
import type { PieceType } from "../types";
import { createBoard, names, sq } from "./helpers";

const moves = (type: PieceType, from: string, pieces: Record<string, string>) =>
  names(pieceRules[type].getMoves(createBoard(pieces), sq(from)));

const attacks = (type: PieceType, from: string, pieces: Record<string, string>) =>
  names(pieceRules[type].getAttacks(createBoard(pieces), sq(from)));

describe("torre", () => {
  it("se mueve en línea recta por todo el tablero", () => {
    expect(moves("R", "a1", { a1: "WR" })).toEqual(
      ["a2", "a3", "a4", "a5", "a6", "a7", "a8", "b1", "c1", "d1", "e1", "f1", "g1", "h1"],
    );
  });

  it("captura a la rival que la bloquea y se detiene ante una propia", () => {
    expect(moves("R", "a1", { a1: "WR", a3: "BP", c1: "WN" })).toEqual(["a2", "a3", "b1"]);
  });

  it("defiende a la pieza propia que la bloquea", () => {
    expect(attacks("R", "a1", { a1: "WR", a3: "BP", c1: "WN" })).toEqual(["a2", "a3", "b1", "c1"]);
  });
});

describe("alfil", () => {
  it("se mueve en diagonal hasta chocar con una pieza", () => {
    expect(moves("B", "c1", { c1: "WB", e3: "BP", b2: "WP" })).toEqual(["d2", "e3"]);
  });
});

describe("dama", () => {
  it("combina los movimientos de torre y alfil", () => {
    const board = { d4: "WQ", d6: "BP", f6: "BP", b2: "WP" };

    expect(moves("Q", "d4", board)).toEqual(
      [...moves("R", "d4", board), ...moves("B", "d4", board)].sort(),
    );
    expect(moves("Q", "d4", { d4: "WQ" })).toHaveLength(27);
  });
});

describe("caballo", () => {
  it("salta en L por encima de otras piezas", () => {
    expect(moves("N", "b1", { b1: "WN", a2: "WP", b2: "WP", c2: "WP" })).toEqual(
      ["a3", "c3", "d2"],
    );
  });

  it("no cae sobre piezas propias, pero sí captura rivales", () => {
    expect(moves("N", "a1", { a1: "WN", b3: "WP", c2: "BP" })).toEqual(["c2"]);
  });
});

describe("rey", () => {
  it("se mueve una casilla en cualquier dirección", () => {
    expect(moves("K", "d4", { d4: "WK" })).toEqual(
      ["c3", "c4", "c5", "d3", "d5", "e3", "e4", "e5"],
    );
    expect(moves("K", "a1", { a1: "WK" })).toEqual(["a2", "b1", "b2"]);
  });
});

describe("peón", () => {
  it("avanza una o dos casillas desde su fila inicial, según su color", () => {
    expect(moves("P", "e2", { e2: "WP" })).toEqual(["e3", "e4"]);
    expect(moves("P", "e7", { e7: "BP" })).toEqual(["e5", "e6"]);
  });

  it("avanza solo una casilla fuera de su fila inicial", () => {
    expect(moves("P", "e3", { e3: "WP" })).toEqual(["e4"]);
  });

  it("no avanza si está bloqueado ni captura de frente", () => {
    expect(moves("P", "e2", { e2: "WP", e3: "BP" })).toEqual([]);
    expect(moves("P", "e2", { e2: "WP", e4: "BP" })).toEqual(["e3"]);
  });

  it("captura en diagonal solo piezas rivales", () => {
    expect(moves("P", "e4", { e4: "WP", e5: "BP", d5: "BP", f5: "WN" })).toEqual(["d5"]);
  });

  it("no captura saltando de un borde al otro", () => {
    expect(moves("P", "a4", { a4: "WP", b5: "BP", h5: "BP" })).toEqual(["a5", "b5"]);
  });

  it("amenaza sus diagonales aunque estén vacías, pero no su avance", () => {
    expect(attacks("P", "e4", { e4: "WP" })).toEqual(["d5", "f5"]);
    expect(attacks("P", "e5", { e5: "BP" })).toEqual(["d4", "f4"]);
  });
});
