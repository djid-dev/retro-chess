import { describe, expect, it } from "vitest";

import { createState, legalMoves, pieceAt, play } from "./helpers";

const WHITE = { e1: "WK", a1: "WR", h1: "WR", e8: "BK" };

// Destinos del rey blanco que son enroque
const castlingMoves = (state: Parameters<typeof legalMoves>[0]) =>
  legalMoves(state, "e1").filter((to) => to === "g1" || to === "c1");

describe("enroque", () => {
  it("se permite a ambos lados si nada lo impide", () => {
    expect(castlingMoves(createState(WHITE))).toEqual(["c1", "g1"]);
  });

  it("mueve también la torre", () => {
    const short = play(createState(WHITE), "e1g1");
    expect([pieceAt(short, "g1"), pieceAt(short, "f1"), pieceAt(short, "h1")]).toEqual(
      ["WK", "WR", "●"],
    );

    const long = play(createState(WHITE), "e1c1");
    expect([pieceAt(long, "c1"), pieceAt(long, "d1"), pieceAt(long, "a1")]).toEqual(
      ["WK", "WR", "●"],
    );
  });

  it("funciona igual para las negras", () => {
    const state = createState({ e8: "BK", a8: "BR", h8: "BR", e1: "WK" }, { colorTurn: "B" });
    expect(legalMoves(state, "e8")).toEqual(expect.arrayContaining(["c8", "g8"]));

    const castled = play(state, "e8g8");
    expect([pieceAt(castled, "g8"), pieceAt(castled, "f8")]).toEqual(["BK", "BR"]);
  });

  it.each([
    ["hay una pieza en medio", { b1: "WN", f1: "WB" }, []],
    ["el rey está en jaque", { e5: "BR" }, []],
    ["el rey pasaría por una casilla atacada", { f5: "BR" }, ["c1"]],
    ["el rey acabaría en una casilla atacada", { g5: "BR" }, ["c1"]],
  ])("no se permite si %s", (_reason, extraPieces, expected) => {
    expect(castlingMoves(createState({ ...WHITE, ...extraPieces }))).toEqual(expected);
  });

  it("largo se permite aunque b1 esté atacada", () => {
    expect(castlingMoves(createState({ ...WHITE, b5: "BR" }))).toContain("c1");
  });

  it("se pierde para siempre al mover el rey, aunque vuelva", () => {
    expect(castlingMoves(play(createState(WHITE), "e1e2 e8e7 e2e1 e7e8"))).toEqual([]);
  });

  it("se pierde solo en el lado de la torre que se movió", () => {
    expect(castlingMoves(play(createState(WHITE), "h1h2 e8e7 h2h1 e7e8"))).toEqual(["c1"]);
  });

  it("se pierde si capturan la torre, aunque otra ocupe su esquina", () => {
    const state = createState({ ...WHITE, g2: "BB", h5: "WR" }, { colorTurn: "B" });

    // El alfil captura en h1 y la torre de h5 lo recaptura
    expect(castlingMoves(play(state, "g2h1 h5h1 e8e7"))).toEqual(["c1"]);
  });
});
