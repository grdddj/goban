import { describe, it, expect } from 'vitest';
import { createBoard, getStone, setStone, cloneBoard } from '../../src/engine/board';
import type { BoardSize } from '../../src/engine/types';

describe('Board', () => {
  describe('createBoard', () => {
    it.each([9, 13, 19] as BoardSize[])('creates empty %dx%d board', (size) => {
      const board = createBoard(size);

      expect(board.length).toBe(size);
      expect(board[0]?.length).toBe(size);

      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          expect(getStone(board, { x, y })).toBeNull();
        }
      }
    });
  });

  describe('getStone', () => {
    it('returns stone at position', () => {
      const board = createBoard(9);
      board[3]![4] = 'black';

      expect(getStone(board, { x: 4, y: 3 })).toBe('black');
    });

    it('returns null for empty position', () => {
      const board = createBoard(9);

      expect(getStone(board, { x: 4, y: 3 })).toBeNull();
    });

    it('returns null for out of bounds position', () => {
      const board = createBoard(9);

      expect(getStone(board, { x: -1, y: 0 })).toBeNull();
      expect(getStone(board, { x: 0, y: -1 })).toBeNull();
      expect(getStone(board, { x: 9, y: 0 })).toBeNull();
      expect(getStone(board, { x: 0, y: 9 })).toBeNull();
    });
  });

  describe('setStone', () => {
    it('places stone at position', () => {
      const board = createBoard(9);
      const newBoard = setStone(board, { x: 4, y: 3 }, 'black');

      expect(getStone(newBoard, { x: 4, y: 3 })).toBe('black');
    });

    it('does not mutate original board', () => {
      const board = createBoard(9);
      setStone(board, { x: 4, y: 3 }, 'black');

      expect(getStone(board, { x: 4, y: 3 })).toBeNull();
    });

    it('can remove stone by setting null', () => {
      const board = createBoard(9);
      const boardWithStone = setStone(board, { x: 4, y: 3 }, 'black');
      const boardWithoutStone = setStone(boardWithStone, { x: 4, y: 3 }, null);

      expect(getStone(boardWithoutStone, { x: 4, y: 3 })).toBeNull();
    });
  });

  describe('cloneBoard', () => {
    it('creates deep copy of board', () => {
      const board = createBoard(9);
      board[3]![4] = 'black';
      board[5]![6] = 'white';

      const cloned = cloneBoard(board);

      expect(getStone(cloned, { x: 4, y: 3 })).toBe('black');
      expect(getStone(cloned, { x: 6, y: 5 })).toBe('white');
    });

    it('modifying clone does not affect original', () => {
      const board = createBoard(9);
      board[3]![4] = 'black';

      const cloned = cloneBoard(board);
      cloned[3]![4] = 'white';

      expect(getStone(board, { x: 4, y: 3 })).toBe('black');
      expect(getStone(cloned, { x: 4, y: 3 })).toBe('white');
    });
  });
});
