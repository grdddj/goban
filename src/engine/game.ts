import type { Game, Move, Position, BoardSize, BoardState, Stone } from './types';
import { createBoard, Board, getStone } from './board';
import { isValidMove, applyMove } from './rules';

function generateId(): string {
  return crypto.randomUUID();
}

export function createGame(boardSize: BoardSize, title?: string): Game {
  const now = new Date().toISOString();
  const game: Game = {
    id: generateId(),
    boardSize,
    moves: [],
    createdAt: now,
    updatedAt: now,
    status: 'recording',
  };
  if (title !== undefined) {
    game.title = title;
  }
  return game;
}

export function getCurrentPlayer(game: Game): 'black' | 'white' {
  const lastMove = game.moves.at(-1);
  if (!lastMove) {
    return 'black';
  }
  return lastMove.color === 'black' ? 'white' : 'black';
}

export function isGameOver(game: Game): boolean {
  if (game.status === 'completed') {
    return true;
  }

  const moves = game.moves;
  if (moves.length < 2) {
    return false;
  }

  const lastMove = moves.at(-1);
  const secondLastMove = moves.at(-2);

  if (lastMove?.type === 'resign') {
    return true;
  }

  if (lastMove?.type === 'pass' && secondLastMove?.type === 'pass') {
    return true;
  }

  return false;
}

export type MoveError = 'occupied' | 'ko' | 'suicide' | 'out_of_bounds' | 'game_over';

export type MakeMoveResult =
  | { success: true; game: Game; captures: Position[] }
  | { success: false; error: MoveError };

export function makeMove(game: Game, position: Position): MakeMoveResult {
  if (isGameOver(game)) {
    return { success: false, error: 'game_over' };
  }

  const boardState = computeBoardState(game);
  const currentPlayer = getCurrentPlayer(game);

  if (!isValidMove(boardState.stones as Board, position, currentPlayer, boardState.koPoint)) {
    const stone = getStone(boardState.stones as Board, position);
    if (stone !== null) {
      return { success: false, error: 'occupied' };
    }
    if (boardState.koPoint?.x === position.x && boardState.koPoint?.y === position.y) {
      return { success: false, error: 'ko' };
    }
    if (
      position.x < 0 ||
      position.y < 0 ||
      position.x >= game.boardSize ||
      position.y >= game.boardSize
    ) {
      return { success: false, error: 'out_of_bounds' };
    }
    return { success: false, error: 'suicide' };
  }

  const moveResult = applyMove(
    boardState.stones as Board,
    position,
    currentPlayer,
    boardState.koPoint
  );

  const move: Move = {
    type: 'place',
    position,
    color: currentPlayer,
    timestamp: new Date().toISOString(),
  };

  const newGame: Game = {
    ...game,
    moves: [...game.moves, move],
    updatedAt: new Date().toISOString(),
  };

  return { success: true, game: newGame, captures: moveResult.captures };
}

export function pass(game: Game): Game {
  if (isGameOver(game)) {
    return game;
  }

  const currentPlayer = getCurrentPlayer(game);
  const move: Move = {
    type: 'pass',
    color: currentPlayer,
    timestamp: new Date().toISOString(),
  };

  const newGame: Game = {
    ...game,
    moves: [...game.moves, move],
    updatedAt: new Date().toISOString(),
  };

  if (isGameOver(newGame)) {
    return { ...newGame, status: 'completed' };
  }

  return newGame;
}

export function resign(game: Game): Game {
  if (isGameOver(game)) {
    return game;
  }

  const currentPlayer = getCurrentPlayer(game);
  const move: Move = {
    type: 'resign',
    color: currentPlayer,
    timestamp: new Date().toISOString(),
  };

  return {
    ...game,
    moves: [...game.moves, move],
    updatedAt: new Date().toISOString(),
    status: 'completed',
  };
}

export function computeBoardState(game: Game, upToMove?: number): BoardState {
  const board: Board = createBoard(game.boardSize);
  const stones: Stone[][] = board;
  let currentPlayer: 'black' | 'white' = 'black';
  let koPoint: Position | null = null;
  const captures = { black: 0, white: 0 };
  let isComplete = false;

  const movesToApply = upToMove !== undefined ? game.moves.slice(0, upToMove) : game.moves;

  let lastMoveType: string | null = null;
  let secondLastMoveType: string | null = null;

  for (let i = 0; i < movesToApply.length; i++) {
    const move = movesToApply[i]!;

    if (move.type === 'place' && move.position) {
      const result = applyMove(stones, move.position, move.color, koPoint);
      for (let y = 0; y < game.boardSize; y++) {
        for (let x = 0; x < game.boardSize; x++) {
          stones[y]![x] = result.board[y]![x]!;
        }
      }
      koPoint = result.koPoint;

      if (move.color === 'black') {
        captures.black += result.captures.length;
      } else {
        captures.white += result.captures.length;
      }
    } else if (move.type === 'pass') {
      koPoint = null;
    } else if (move.type === 'resign') {
      isComplete = true;
    }

    secondLastMoveType = lastMoveType;
    lastMoveType = move.type;
    currentPlayer = move.color === 'black' ? 'white' : 'black';
  }

  if (lastMoveType === 'pass' && secondLastMoveType === 'pass') {
    isComplete = true;
  }

  return {
    stones,
    currentPlayer,
    moveNumber: movesToApply.length,
    koPoint,
    captures,
    isComplete,
  };
}
