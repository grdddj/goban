import { describe, it, expect } from 'vitest';
import { createBoard, setStone } from '../../src/engine/board';
import {
  countLiberties,
  findGroup,
  findCaptures,
  isValidMove,
  applyMove,
} from '../../src/engine/rules';

describe('Rules', () => {
  describe('countLiberties', () => {
    it('counts 4 liberties for single stone in center', () => {
      const board = createBoard(9);
      const boardWithStone = setStone(board, { x: 4, y: 4 }, 'black');

      expect(countLiberties(boardWithStone, { x: 4, y: 4 })).toBe(4);
    });

    it('counts 3 liberties for single stone on edge', () => {
      const board = createBoard(9);
      const boardWithStone = setStone(board, { x: 0, y: 4 }, 'black');

      expect(countLiberties(boardWithStone, { x: 0, y: 4 })).toBe(3);
    });

    it('counts 2 liberties for single stone in corner', () => {
      const board = createBoard(9);
      const boardWithStone = setStone(board, { x: 0, y: 0 }, 'black');

      expect(countLiberties(boardWithStone, { x: 0, y: 0 })).toBe(2);
    });

    it('counts shared liberties for connected group', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'black');
      board = setStone(board, { x: 5, y: 4 }, 'black');

      expect(countLiberties(board, { x: 4, y: 4 })).toBe(6);
      expect(countLiberties(board, { x: 5, y: 4 })).toBe(6);
    });

    it('reduces liberties when surrounded', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'black');
      board = setStone(board, { x: 4, y: 3 }, 'white');
      board = setStone(board, { x: 4, y: 5 }, 'white');
      board = setStone(board, { x: 3, y: 4 }, 'white');

      expect(countLiberties(board, { x: 4, y: 4 })).toBe(1);
    });

    it('returns 0 for completely surrounded stone', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'black');
      board = setStone(board, { x: 4, y: 3 }, 'white');
      board = setStone(board, { x: 4, y: 5 }, 'white');
      board = setStone(board, { x: 3, y: 4 }, 'white');
      board = setStone(board, { x: 5, y: 4 }, 'white');

      expect(countLiberties(board, { x: 4, y: 4 })).toBe(0);
    });
  });

  describe('findGroup', () => {
    it('finds single stone group', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'black');

      const group = findGroup(board, { x: 4, y: 4 });

      expect(group).toHaveLength(1);
      expect(group).toContainEqual({ x: 4, y: 4 });
    });

    it('finds connected stones in group', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'black');
      board = setStone(board, { x: 5, y: 4 }, 'black');
      board = setStone(board, { x: 4, y: 5 }, 'black');

      const group = findGroup(board, { x: 4, y: 4 });

      expect(group).toHaveLength(3);
      expect(group).toContainEqual({ x: 4, y: 4 });
      expect(group).toContainEqual({ x: 5, y: 4 });
      expect(group).toContainEqual({ x: 4, y: 5 });
    });

    it('does not include diagonal stones in group', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'black');
      board = setStone(board, { x: 5, y: 5 }, 'black');

      const group = findGroup(board, { x: 4, y: 4 });

      expect(group).toHaveLength(1);
    });

    it('does not include opponent stones in group', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'black');
      board = setStone(board, { x: 5, y: 4 }, 'white');

      const group = findGroup(board, { x: 4, y: 4 });

      expect(group).toHaveLength(1);
    });
  });

  describe('findCaptures', () => {
    it('returns empty array when no captures', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'black');

      const captures = findCaptures(board, { x: 4, y: 4 }, 'black');

      expect(captures).toHaveLength(0);
    });

    it('captures single surrounded stone', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'white');
      board = setStone(board, { x: 4, y: 3 }, 'black');
      board = setStone(board, { x: 4, y: 5 }, 'black');
      board = setStone(board, { x: 3, y: 4 }, 'black');
      board = setStone(board, { x: 5, y: 4 }, 'black');

      const captures = findCaptures(board, { x: 5, y: 4 }, 'black');

      expect(captures).toHaveLength(1);
      expect(captures).toContainEqual({ x: 4, y: 4 });
    });

    it('captures group of surrounded stones', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'white');
      board = setStone(board, { x: 5, y: 4 }, 'white');
      board = setStone(board, { x: 3, y: 4 }, 'black');
      board = setStone(board, { x: 6, y: 4 }, 'black');
      board = setStone(board, { x: 4, y: 3 }, 'black');
      board = setStone(board, { x: 5, y: 3 }, 'black');
      board = setStone(board, { x: 4, y: 5 }, 'black');
      board = setStone(board, { x: 5, y: 5 }, 'black');

      const captures = findCaptures(board, { x: 6, y: 4 }, 'black');

      expect(captures).toHaveLength(2);
      expect(captures).toContainEqual({ x: 4, y: 4 });
      expect(captures).toContainEqual({ x: 5, y: 4 });
    });

    it('captures corner stone', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 0, y: 0 }, 'white');
      board = setStone(board, { x: 1, y: 0 }, 'black');
      board = setStone(board, { x: 0, y: 1 }, 'black');

      const captures = findCaptures(board, { x: 0, y: 1 }, 'black');

      expect(captures).toHaveLength(1);
      expect(captures).toContainEqual({ x: 0, y: 0 });
    });
  });

  describe('isValidMove (ko rule)', () => {
    it('allows move when no ko', () => {
      const board = createBoard(9);

      expect(isValidMove(board, { x: 4, y: 4 }, 'black', null)).toBe(true);
    });

    it('rejects move at ko point', () => {
      const board = createBoard(9);

      expect(isValidMove(board, { x: 4, y: 4 }, 'black', { x: 4, y: 4 })).toBe(false);
    });

    it('allows move adjacent to ko point', () => {
      const board = createBoard(9);

      expect(isValidMove(board, { x: 5, y: 4 }, 'black', { x: 4, y: 4 })).toBe(true);
    });
  });

  describe('isValidMove (suicide)', () => {
    it('rejects suicide move (single stone)', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 3 }, 'white');
      board = setStone(board, { x: 4, y: 5 }, 'white');
      board = setStone(board, { x: 3, y: 4 }, 'white');
      board = setStone(board, { x: 5, y: 4 }, 'white');

      expect(isValidMove(board, { x: 4, y: 4 }, 'black', null)).toBe(false);
    });

    it('allows move that captures opponent (not suicide)', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'white');
      board = setStone(board, { x: 4, y: 3 }, 'black');
      board = setStone(board, { x: 4, y: 5 }, 'black');
      board = setStone(board, { x: 3, y: 4 }, 'black');

      expect(isValidMove(board, { x: 5, y: 4 }, 'black', null)).toBe(true);
    });

    it('allows move that connects to group with liberties', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'black');
      board = setStone(board, { x: 4, y: 3 }, 'white');
      board = setStone(board, { x: 4, y: 6 }, 'white');
      board = setStone(board, { x: 3, y: 5 }, 'white');
      board = setStone(board, { x: 5, y: 5 }, 'white');

      expect(isValidMove(board, { x: 4, y: 5 }, 'black', null)).toBe(true);
    });

    it('rejects group suicide', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'black');
      board = setStone(board, { x: 4, y: 3 }, 'white');
      board = setStone(board, { x: 4, y: 6 }, 'white');
      board = setStone(board, { x: 3, y: 4 }, 'white');
      board = setStone(board, { x: 3, y: 5 }, 'white');
      board = setStone(board, { x: 5, y: 4 }, 'white');
      board = setStone(board, { x: 5, y: 5 }, 'white');

      expect(isValidMove(board, { x: 4, y: 5 }, 'black', null)).toBe(false);
    });
  });

  describe('isValidMove (occupied)', () => {
    it('rejects move on occupied position', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'black');

      expect(isValidMove(board, { x: 4, y: 4 }, 'white', null)).toBe(false);
    });
  });

  describe('isValidMove (bounds)', () => {
    it('rejects out of bounds moves', () => {
      const board = createBoard(9);

      expect(isValidMove(board, { x: -1, y: 0 }, 'black', null)).toBe(false);
      expect(isValidMove(board, { x: 0, y: -1 }, 'black', null)).toBe(false);
      expect(isValidMove(board, { x: 9, y: 0 }, 'black', null)).toBe(false);
      expect(isValidMove(board, { x: 0, y: 9 }, 'black', null)).toBe(false);
    });
  });

  describe('applyMove', () => {
    it('places stone on empty board', () => {
      const board = createBoard(9);

      const result = applyMove(board, { x: 4, y: 4 }, 'black', null);

      expect(result.board[4]![4]).toBe('black');
      expect(result.captures).toHaveLength(0);
      expect(result.koPoint).toBeNull();
    });

    it('removes captured stones', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'white');
      board = setStone(board, { x: 4, y: 3 }, 'black');
      board = setStone(board, { x: 4, y: 5 }, 'black');
      board = setStone(board, { x: 3, y: 4 }, 'black');

      const result = applyMove(board, { x: 5, y: 4 }, 'black', null);

      expect(result.board[4]![4]).toBeNull();
      expect(result.captures).toHaveLength(1);
      expect(result.captures).toContainEqual({ x: 4, y: 4 });
    });

    it('sets ko point when single stone captured in ko shape', () => {
      // Classic ko shape:
      //     3   4   5
      //   +---+---+---+
      // 3 |   | B |   |
      //   +---+---+---+
      // 4 | B | W | B |
      //   +---+---+---+
      // 5 | W |   | W |
      //   +---+---+---+
      // 6 |   | W |   |
      //   +---+---+---+
      // Black plays at (4,5), captures white at (4,4), ko point should be (4,4)
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'white');
      board = setStone(board, { x: 4, y: 3 }, 'black');
      board = setStone(board, { x: 3, y: 4 }, 'black');
      board = setStone(board, { x: 5, y: 4 }, 'black');
      board = setStone(board, { x: 3, y: 5 }, 'white');
      board = setStone(board, { x: 5, y: 5 }, 'white');
      board = setStone(board, { x: 4, y: 6 }, 'white');

      const result = applyMove(board, { x: 4, y: 5 }, 'black', null);

      expect(result.captures).toHaveLength(1);
      expect(result.captures).toContainEqual({ x: 4, y: 4 });
      expect(result.koPoint).toEqual({ x: 4, y: 4 });
    });

    it('does not set ko point when multiple stones captured', () => {
      let board = createBoard(9);
      board = setStone(board, { x: 4, y: 4 }, 'white');
      board = setStone(board, { x: 5, y: 4 }, 'white');
      board = setStone(board, { x: 3, y: 4 }, 'black');
      board = setStone(board, { x: 6, y: 4 }, 'black');
      board = setStone(board, { x: 4, y: 3 }, 'black');
      board = setStone(board, { x: 5, y: 3 }, 'black');
      board = setStone(board, { x: 4, y: 5 }, 'black');

      const result = applyMove(board, { x: 5, y: 5 }, 'black', null);

      expect(result.koPoint).toBeNull();
      expect(result.captures).toHaveLength(2);
    });
  });
});
