import { useState, useCallback, useEffect } from 'react';
import type { Game, BoardState, Position } from '../engine/types';
import { computeBoardState } from '../engine/game';

interface UseReplayReturn {
  currentMove: number;
  totalMoves: number;
  boardState: BoardState;
  lastMove: Position | null;
  isAtStart: boolean;
  isAtEnd: boolean;
  goToMove: (move: number) => void;
  goToFirst: () => void;
  goToLast: () => void;
  goToNext: () => void;
  goToPrev: () => void;
}

function getLastMovePosition(game: Game, moveNumber: number): Position | null {
  if (moveNumber <= 0) return null;
  const move = game.moves[moveNumber - 1];
  if (move?.type === 'place' && move.position) {
    return move.position;
  }
  return null;
}

export function useReplay(game: Game): UseReplayReturn {
  const [currentMove, setCurrentMove] = useState(game.moves.length);
  const totalMoves = game.moves.length;

  useEffect(() => {
    setCurrentMove(game.moves.length);
  }, [game.moves.length]);

  const boardState = computeBoardState(game, currentMove);
  const lastMove = getLastMovePosition(game, currentMove);

  const isAtStart = currentMove === 0;
  const isAtEnd = currentMove === totalMoves;

  const goToMove = useCallback(
    (move: number) => {
      const clampedMove = Math.max(0, Math.min(move, totalMoves));
      setCurrentMove(clampedMove);
    },
    [totalMoves]
  );

  const goToFirst = useCallback(() => {
    setCurrentMove(0);
  }, []);

  const goToLast = useCallback(() => {
    setCurrentMove(totalMoves);
  }, [totalMoves]);

  const goToNext = useCallback(() => {
    setCurrentMove((current) => Math.min(current + 1, totalMoves));
  }, [totalMoves]);

  const goToPrev = useCallback(() => {
    setCurrentMove((current) => Math.max(current - 1, 0));
  }, []);

  return {
    currentMove,
    totalMoves,
    boardState,
    lastMove,
    isAtStart,
    isAtEnd,
    goToMove,
    goToFirst,
    goToLast,
    goToNext,
    goToPrev,
  };
}
