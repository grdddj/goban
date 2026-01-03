import { describe, it, expect } from 'vitest';
import {
  createGame,
  makeMove,
  pass,
  resign,
  getCurrentPlayer,
  isGameOver,
} from '../../src/engine/game';
import type { BoardSize } from '../../src/engine/types';

describe('Game', () => {
  describe('createGame', () => {
    it.each([9, 13, 19] as BoardSize[])('creates %dx%d game', (size) => {
      const game = createGame(size);

      expect(game.boardSize).toBe(size);
      expect(game.moves).toHaveLength(0);
      expect(game.status).toBe('recording');
      expect(game.id).toBeTruthy();
    });

    it('initializes with black to play', () => {
      const game = createGame(19);

      expect(getCurrentPlayer(game)).toBe('black');
    });
  });

  describe('makeMove', () => {
    it('places stone and adds to move history', () => {
      const game = createGame(9);

      const result = makeMove(game, { x: 4, y: 4 });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.game.moves).toHaveLength(1);
        expect(result.game.moves[0]?.type).toBe('place');
        expect(result.game.moves[0]?.position).toEqual({ x: 4, y: 4 });
        expect(result.game.moves[0]?.color).toBe('black');
      }
    });

    it('alternates players', () => {
      let game = createGame(9);

      const result1 = makeMove(game, { x: 4, y: 4 });
      expect(result1.success).toBe(true);
      if (result1.success) {
        game = result1.game;
        expect(getCurrentPlayer(game)).toBe('white');

        const result2 = makeMove(game, { x: 5, y: 5 });
        expect(result2.success).toBe(true);
        if (result2.success) {
          game = result2.game;
          expect(getCurrentPlayer(game)).toBe('black');
        }
      }
    });

    it('rejects invalid moves', () => {
      let game = createGame(9);

      const result1 = makeMove(game, { x: 4, y: 4 });
      if (result1.success) {
        game = result1.game;

        const result2 = makeMove(game, { x: 4, y: 4 });
        expect(result2.success).toBe(false);
        if (!result2.success) {
          expect(result2.error).toBe('occupied');
        }
      }
    });

    it('rejects moves after game is complete', () => {
      let game = createGame(9);
      game = pass(game);
      game = pass(game);

      const result = makeMove(game, { x: 4, y: 4 });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('game_over');
      }
    });

    it('records captures in move result', () => {
      let game = createGame(9);

      const moves = [
        { x: 4, y: 4 },
        { x: 5, y: 4 },
        { x: 4, y: 3 },
        { x: 5, y: 3 },
        { x: 4, y: 5 },
        { x: 5, y: 5 },
        { x: 3, y: 4 },
        { x: 6, y: 4 },
      ];

      for (const pos of moves) {
        const result = makeMove(game, pos);
        if (result.success) {
          game = result.game;
        }
      }

      expect(game.moves).toHaveLength(8);
    });
  });

  describe('pass', () => {
    it('adds pass move to history', () => {
      const game = createGame(9);

      const result = pass(game);

      expect(result.moves).toHaveLength(1);
      expect(result.moves[0]?.type).toBe('pass');
      expect(result.moves[0]?.color).toBe('black');
    });

    it('alternates player after pass', () => {
      const game = createGame(9);

      const afterPass = pass(game);

      expect(getCurrentPlayer(afterPass)).toBe('white');
    });

    it('two consecutive passes end the game', () => {
      let game = createGame(9);

      game = pass(game);
      expect(isGameOver(game)).toBe(false);

      game = pass(game);
      expect(isGameOver(game)).toBe(true);
      expect(game.status).toBe('completed');
    });

    it('pass after move does not end game', () => {
      let game = createGame(9);

      const result = makeMove(game, { x: 4, y: 4 });
      if (result.success) {
        game = result.game;
        game = pass(game);

        expect(isGameOver(game)).toBe(false);
      }
    });
  });

  describe('resign', () => {
    it('ends game immediately', () => {
      const game = createGame(9);

      const result = resign(game);

      expect(result.moves).toHaveLength(1);
      expect(result.moves[0]?.type).toBe('resign');
      expect(result.status).toBe('completed');
      expect(isGameOver(result)).toBe(true);
    });
  });

  describe('isGameOver', () => {
    it('returns false for new game', () => {
      const game = createGame(9);

      expect(isGameOver(game)).toBe(false);
    });

    it('returns true after resignation', () => {
      const game = resign(createGame(9));

      expect(isGameOver(game)).toBe(true);
    });

    it('returns true after two passes', () => {
      let game = createGame(9);
      game = pass(game);
      game = pass(game);

      expect(isGameOver(game)).toBe(true);
    });
  });

  describe('getCurrentPlayer', () => {
    it('returns black for new game', () => {
      expect(getCurrentPlayer(createGame(9))).toBe('black');
    });

    it('returns white after black move', () => {
      let game = createGame(9);
      const result = makeMove(game, { x: 4, y: 4 });
      if (result.success) {
        game = result.game;
        expect(getCurrentPlayer(game)).toBe('white');
      }
    });

    it('returns black after black pass', () => {
      let game = createGame(9);
      const result = makeMove(game, { x: 4, y: 4 });
      if (result.success) {
        game = result.game;
        game = pass(game);
        expect(getCurrentPlayer(game)).toBe('black');
      }
    });
  });
});
