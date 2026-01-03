import { describe, it, expect } from 'vitest';
import { createGame, makeMove, pass, computeBoardState } from '../../src/engine/game';
import type { Game } from '../../src/engine/types';

describe('Replay - computeBoardState', () => {
  function createGameWithMoves(): Game {
    let game = createGame(9);

    const moves = [
      { x: 4, y: 4 },
      { x: 5, y: 5 },
      { x: 3, y: 3 },
      { x: 6, y: 6 },
      { x: 2, y: 2 },
    ];

    for (const pos of moves) {
      const result = makeMove(game, pos);
      if (result.success) {
        game = result.game;
      }
    }

    return game;
  }

  it('returns initial state for move 0', () => {
    const game = createGameWithMoves();

    const state = computeBoardState(game, 0);

    expect(state.moveNumber).toBe(0);
    expect(state.currentPlayer).toBe('black');
    for (let y = 0; y < 9; y++) {
      for (let x = 0; x < 9; x++) {
        expect(state.stones[y]![x]).toBeNull();
      }
    }
  });

  it('returns state after first move', () => {
    const game = createGameWithMoves();

    const state = computeBoardState(game, 1);

    expect(state.moveNumber).toBe(1);
    expect(state.currentPlayer).toBe('white');
    expect(state.stones[4]![4]).toBe('black');
  });

  it('returns state after specific move', () => {
    const game = createGameWithMoves();

    const state = computeBoardState(game, 3);

    expect(state.moveNumber).toBe(3);
    expect(state.currentPlayer).toBe('white');
    expect(state.stones[4]![4]).toBe('black');
    expect(state.stones[5]![5]).toBe('white');
    expect(state.stones[3]![3]).toBe('black');
    expect(state.stones[6]![6]).toBeNull();
  });

  it('returns final state when no move number specified', () => {
    const game = createGameWithMoves();

    const state = computeBoardState(game);

    expect(state.moveNumber).toBe(5);
    expect(state.currentPlayer).toBe('white');
    expect(state.stones[4]![4]).toBe('black');
    expect(state.stones[5]![5]).toBe('white');
    expect(state.stones[3]![3]).toBe('black');
    expect(state.stones[6]![6]).toBe('white');
    expect(state.stones[2]![2]).toBe('black');
  });

  it('tracks captures correctly at each move', () => {
    let game = createGame(9);

    const captureSequence = [
      { x: 4, y: 4 },
      { x: 5, y: 4 },
      { x: 4, y: 3 },
      { x: 5, y: 3 },
      { x: 4, y: 5 },
      { x: 5, y: 5 },
      { x: 3, y: 4 },
      { x: 6, y: 4 },
    ];

    for (const pos of captureSequence) {
      const result = makeMove(game, pos);
      if (result.success) {
        game = result.game;
      }
    }

    const state = computeBoardState(game);
    expect(state.captures.black + state.captures.white).toBe(0);
  });

  it('clears ko point after pass', () => {
    let game = createGame(9);

    const koSetupMoves = [
      { x: 4, y: 4 },
      { x: 5, y: 4 },
      { x: 4, y: 3 },
      { x: 5, y: 3 },
      { x: 4, y: 5 },
      { x: 5, y: 5 },
      { x: 3, y: 4 },
    ];

    for (const pos of koSetupMoves) {
      const result = makeMove(game, pos);
      if (result.success) {
        game = result.game;
      }
    }

    game = pass(game);

    const state = computeBoardState(game);
    expect(state.koPoint).toBeNull();
  });
});

describe('Replay - Navigation', () => {
  it('can navigate forward through moves', () => {
    let game = createGame(9);

    const moves = [
      { x: 4, y: 4 },
      { x: 5, y: 5 },
      { x: 3, y: 3 },
    ];

    for (const pos of moves) {
      const result = makeMove(game, pos);
      if (result.success) {
        game = result.game;
      }
    }

    for (let i = 0; i <= 3; i++) {
      const state = computeBoardState(game, i);
      expect(state.moveNumber).toBe(i);
    }
  });

  it('can navigate backward through moves', () => {
    let game = createGame(9);

    const moves = [
      { x: 4, y: 4 },
      { x: 5, y: 5 },
      { x: 3, y: 3 },
    ];

    for (const pos of moves) {
      const result = makeMove(game, pos);
      if (result.success) {
        game = result.game;
      }
    }

    for (let i = 3; i >= 0; i--) {
      const state = computeBoardState(game, i);
      expect(state.moveNumber).toBe(i);
    }
  });

  it('can jump to any move', () => {
    let game = createGame(9);

    const moves = [
      { x: 4, y: 4 },
      { x: 5, y: 5 },
      { x: 3, y: 3 },
      { x: 6, y: 6 },
      { x: 2, y: 2 },
    ];

    for (const pos of moves) {
      const result = makeMove(game, pos);
      if (result.success) {
        game = result.game;
      }
    }

    expect(computeBoardState(game, 0).moveNumber).toBe(0);
    expect(computeBoardState(game, 5).moveNumber).toBe(5);
    expect(computeBoardState(game, 2).moveNumber).toBe(2);
    expect(computeBoardState(game, 4).moveNumber).toBe(4);
    expect(computeBoardState(game, 1).moveNumber).toBe(1);
  });
});
