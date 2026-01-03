import type { Stone, Position, BoardSize } from './types';

export type Board = Stone[][];

export function createBoard(size: BoardSize): Board {
  const board: Board = [];
  for (let y = 0; y < size; y++) {
    const row: Stone[] = [];
    for (let x = 0; x < size; x++) {
      row.push(null);
    }
    board.push(row);
  }
  return board;
}

export function getBoardSize(board: Board): number {
  return board.length;
}

export function isInBounds(board: Board, pos: Position): boolean {
  const size = getBoardSize(board);
  return pos.x >= 0 && pos.x < size && pos.y >= 0 && pos.y < size;
}

export function getStone(board: Board, pos: Position): Stone {
  if (!isInBounds(board, pos)) {
    return null;
  }
  return board[pos.y]?.[pos.x] ?? null;
}

export function setStone(board: Board, pos: Position, stone: Stone): Board {
  const newBoard = cloneBoard(board);
  if (isInBounds(board, pos) && newBoard[pos.y]) {
    newBoard[pos.y]![pos.x] = stone;
  }
  return newBoard;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

export function getAdjacentPositions(board: Board, pos: Position): Position[] {
  const adjacent: Position[] = [
    { x: pos.x - 1, y: pos.y },
    { x: pos.x + 1, y: pos.y },
    { x: pos.x, y: pos.y - 1 },
    { x: pos.x, y: pos.y + 1 },
  ];
  return adjacent.filter((p) => isInBounds(board, p));
}
