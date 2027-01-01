import { describe, expect, it } from "vitest";

import { findPieces } from "../board";
import { isKingInCheck } from "../check";
import { initialGameState, playMove } from "../game";
import { getLegalMoves } from "../legalMoves";
import type { GameState } from "../types";
import { createBoard, createState, legalMoves, pieceAt, play } from "./helpers";

describe("jaque", () => {
  it("detecta a la pieza que ataca al rey, salvo si hay otra en medio", () => {
    expect(isKingInCheck(createBoard({ e1: "WK", e8: "BR" }), "W")).toBe(true);
    expect(isKingInCheck(createBoard({ e1: "WK", e8: "BR", e4: "WP" }), "W")).toBe(false);
  });

  it("una pieza clavada no puede destapar a su rey", () => {
    const state = createState({ e1: "WK", e2: "WR", d2: "WN", e8: "BR", a5: "BB", h8: "BK" });

    expect(legalMoves(state, "d2")).toEqual([]);
    expect(legalMoves(state, "e2")).toEqual(["e3", "e4", "e5", "e6", "e7", "e8"]);
  });

  it("obliga a bloquear, capturar o mover el rey", () => {
    const state = createState({ e1: "WK", a4: "WR", h5: "WB", e8: "BR", h8: "BK" });

    expect(legalMoves(state, "a4")).toEqual(["e4"]);
    expect(legalMoves(state, "h5")).toEqual(["e2", "e8"]);
    expect(legalMoves(state, "e1")).toEqual(["d1", "d2", "f1", "f2"]);
  });

  it("los reyes no pueden quedar juntos", () => {
    expect(legalMoves(createState({ e4: "WK", e6: "BK" }), "e4")).toEqual(
      ["d3", "d4", "e3", "f3", "f4"],
    );
  });
});

describe("estado de la partida", () => {
  it("alterna el turno y suma una ronda cuando juegan las negras", () => {
    const afterWhite = play(initialGameState, "e2e4");
    expect(afterWhite).toMatchObject({ colorTurn: "B", round: 1, gameState: "playing" });

    const afterBlack = play(afterWhite, "e7e5");
    expect(afterBlack).toMatchObject({ colorTurn: "W", round: 2, gameState: "playing" });
  });

  it("no modifica el estado anterior", () => {
    const before = structuredClone(initialGameState);
    play(initialGameState, "e2e4 d7d5 e4d5");

    expect(initialGameState).toEqual(before);
  });

  it("avisa del jaque y vuelve a la normalidad al salir de él", () => {
    const check = play(initialGameState, "e2e4 f7f6 d1h5");
    expect(check).toMatchObject({ gameState: "check", winner: null });

    expect(play(check, "g7g6").gameState).toBe("playing");
  });

  it("mate del loco: ganan las negras", () => {
    const state = play(initialGameState, "f2f3 e7e5 g2g4 d8h4");
    expect(state).toMatchObject({ gameState: "checkmate", winner: "B", round: 2 });
  });

  it("mate del pastor: ganan las blancas", () => {
    const state = play(initialGameState, "e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7");

    expect(pieceAt(state, "f7")).toBe("WQ");
    expect(state).toMatchObject({ gameState: "checkmate", winner: "W" });
  });

  it("ahogado: tablas sin ganador", () => {
    const state = play(createState({ a8: "BK", c7: "WK", b1: "WQ" }), "b1b6");
    expect(state).toMatchObject({ gameState: "stalemate", winner: null });
  });
});

describe("número de jugadas posibles", () => {
  const countPositions = (state: GameState, depth: number): number =>
    depth === 0
      ? 1
      : findPieces(state.board, state.colorTurn)
          .flatMap((from) => getLegalMoves(state, from).map((to) => playMove(state, from, to)))
          .reduce((total, next) => total + countPositions(next, depth - 1), 0);

  // Valores conocidos ("perft"): si una regla se rompe, estas cuentas cambian
  it.each([
    [1, 20],
    [2, 400],
    [3, 8902],
  ])("desde el inicio, a %i jugadas hay %i posiciones", (depth, expected) => {
    expect(countPositions(initialGameState, depth)).toBe(expected);
  });
});
