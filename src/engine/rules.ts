import type { Position, Stone } from './types';
import { Board, getStone, setStone, getAdjacentPositions, isInBounds } from './board';

export function findGroup(board: Board, start: Position): Position[] {
  const stone = getStone(board, start);
  if (stone === null) {
    return [];
  }

  const group: Position[] = [];
  const visited = new Set<string>();
  const queue: Position[] = [start];

  const posKey = (p: Position): string => `${p.x},${p.y}`;

  while (queue.length > 0) {
    const pos = queue.shift()!;
    const key = posKey(pos);

    if (visited.has(key)) {
      continue;
    }
    visited.add(key);

    const currentStone = getStone(board, pos);
    if (currentStone !== stone) {
      continue;
    }

    group.push(pos);

    const neighbors = getAdjacentPositions(board, pos);
    for (const neighbor of neighbors) {
      if (!visited.has(posKey(neighbor))) {
        queue.push(neighbor);
      }
    }
  }

  return group;
}

export function countLiberties(board: Board, pos: Position): number {
  const stone = getStone(board, pos);
  if (stone === null) {
    return 0;
  }

  const group = findGroup(board, pos);
  const liberties = new Set<string>();

  const posKey = (p: Position): string => `${p.x},${p.y}`;

  for (const groupPos of group) {
    const neighbors = getAdjacentPositions(board, groupPos);
    for (const neighbor of neighbors) {
      if (getStone(board, neighbor) === null) {
        liberties.add(posKey(neighbor));
      }
    }
  }

  return liberties.size;
}

export function findCaptures(
  board: Board,
  lastMove: Position,
  color: 'black' | 'white'
): Position[] {
  const opponentColor: Stone = color === 'black' ? 'white' : 'black';
  const captures: Position[] = [];
  const checked = new Set<string>();

  const posKey = (p: Position): string => `${p.x},${p.y}`;

  const neighbors = getAdjacentPositions(board, lastMove);
  for (const neighbor of neighbors) {
    const key = posKey(neighbor);
    if (checked.has(key)) {
      continue;
    }

    const neighborStone = getStone(board, neighbor);
    if (neighborStone === opponentColor) {
      const group = findGroup(board, neighbor);
      for (const groupPos of group) {
        checked.add(posKey(groupPos));
      }

      if (countLiberties(board, neighbor) === 0) {
        captures.push(...group);
      }
    }
  }

  return captures;
}

export function isValidMove(
  board: Board,
  pos: Position,
  color: 'black' | 'white',
  koPoint: Position | null
): boolean {
  if (!isInBounds(board, pos)) {
    return false;
  }

  if (getStone(board, pos) !== null) {
    return false;
  }

  if (koPoint && pos.x === koPoint.x && pos.y === koPoint.y) {
    return false;
  }

  const testBoard = setStone(board, pos, color);
  const captures = findCaptures(testBoard, pos, color);

  if (captures.length > 0) {
    return true;
  }

  if (countLiberties(testBoard, pos) === 0) {
    return false;
  }

  return true;
}

export interface MoveResult {
  board: Board;
  captures: Position[];
  koPoint: Position | null;
}

export function applyMove(
  board: Board,
  pos: Position,
  color: 'black' | 'white',
  _koPoint: Position | null
): MoveResult {
  let newBoard = setStone(board, pos, color);
  const captures = findCaptures(newBoard, pos, color);

  for (const captured of captures) {
    newBoard = setStone(newBoard, captured, null);
  }

  let newKoPoint: Position | null = null;
  if (captures.length === 1) {
    const neighbors = getAdjacentPositions(newBoard, pos);
    const ownStoneNeighbors = neighbors.filter((n) => getStone(newBoard, n) === color);
    if (ownStoneNeighbors.length === 0) {
      const liberties = countLiberties(newBoard, pos);
      if (liberties === 1) {
        newKoPoint = captures[0] ?? null;
      }
    }
  }

  return {
    board: newBoard,
    captures,
    koPoint: newKoPoint,
  };
}
