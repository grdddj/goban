import { useState, useCallback } from 'react';
import type { Game, Position, BoardState, BoardSize, LocalGame } from '../engine/types';
import {
  createGame,
  makeMove,
  pass,
  resign,
  isGameOver,
  computeBoardState,
  getCurrentPlayer,
  MoveError,
} from '../engine/game';

interface UseGameReturn {
  game: LocalGame;
  boardState: BoardState;
  currentPlayer: 'black' | 'white';
  isOver: boolean;
  lastMove: Position | null;
  error: string | null;
  placeStone: (pos: Position) => void;
  passMove: () => void;
  resignGame: () => void;
  newGame: (size: BoardSize, title?: string) => void;
  loadGame: (game: LocalGame) => void;
  clearError: () => void;
  viewMoveIndex: number;
  totalMoves: number;
  isViewingHistory: boolean;
  goToMove: (index: number) => void;
  goToFirst: () => void;
  goToPrev: () => void;
  goToNext: () => void;
  goToLast: () => void;
}

function gameToLocalGame(game: Game): LocalGame {
  return {
    ...game,
    isShared: false,
  };
}

function moveErrorToMessage(error: MoveError): string {
  switch (error) {
    case 'occupied':
      return 'Position is already occupied';
    case 'ko':
      return 'Ko rule violation - cannot recapture immediately';
    case 'suicide':
      return 'Suicide move is not allowed';
    case 'out_of_bounds':
      return 'Position is out of bounds';
    case 'game_over':
      return 'Game is already over';
  }
}

export function useGame(initialSize: BoardSize = 19): UseGameReturn {
  const [game, setGame] = useState<LocalGame>(() => gameToLocalGame(createGame(initialSize)));
  const [error, setError] = useState<string | null>(null);
  const [viewMoveIndex, setViewMoveIndex] = useState<number>(-1);

  const totalMoves = game.moves.length;
  const effectiveViewIndex = viewMoveIndex === -1 ? totalMoves : viewMoveIndex;
  const isViewingHistory = effectiveViewIndex < totalMoves;

  const boardState = computeBoardState(game, effectiveViewIndex);
  const currentPlayer = getCurrentPlayer(game);
  const isOver = isGameOver(game);

  const viewedMove = effectiveViewIndex > 0 ? game.moves[effectiveViewIndex - 1] : null;
  const lastMove = viewedMove?.type === 'place' && viewedMove.position ? viewedMove.position : null;

  const placeStone = useCallback((pos: Position) => {
    setError(null);
    setViewMoveIndex(-1);
    setGame((current) => {
      const result = makeMove(current, pos);
      if (result.success) {
        return gameToLocalGame(result.game);
      } else {
        // Silently ignore clicks on occupied positions
        if (result.error !== 'occupied') {
          setError(moveErrorToMessage(result.error));
        }
        return current;
      }
    });
  }, []);

  const passMove = useCallback(() => {
    setError(null);
    setViewMoveIndex(-1);
    setGame((current) => gameToLocalGame(pass(current)));
  }, []);

  const resignGame = useCallback(() => {
    setError(null);
    setViewMoveIndex(-1);
    setGame((current) => gameToLocalGame(resign(current)));
  }, []);

  const newGame = useCallback((size: BoardSize, title?: string) => {
    setError(null);
    setViewMoveIndex(-1);
    setGame(gameToLocalGame(createGame(size, title)));
  }, []);

  const loadGame = useCallback((loadedGame: LocalGame) => {
    setError(null);
    setViewMoveIndex(-1);
    setGame(loadedGame);
  }, []);

  const goToMove = useCallback((index: number) => {
    setViewMoveIndex(index);
  }, []);

  const goToFirst = useCallback(() => {
    setViewMoveIndex(0);
  }, []);

  const goToPrev = useCallback(() => {
    setViewMoveIndex((current) => {
      const effective = current === -1 ? totalMoves : current;
      return Math.max(0, effective - 1);
    });
  }, [totalMoves]);

  const goToNext = useCallback(() => {
    setViewMoveIndex((current) => {
      const effective = current === -1 ? totalMoves : current;
      if (effective >= totalMoves) return -1;
      return effective + 1;
    });
  }, [totalMoves]);

  const goToLast = useCallback(() => {
    setViewMoveIndex(-1);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    game,
    boardState,
    currentPlayer,
    isOver,
    lastMove,
    error,
    placeStone,
    passMove,
    resignGame,
    newGame,
    loadGame,
    clearError,
    viewMoveIndex: effectiveViewIndex,
    totalMoves,
    isViewingHistory,
    goToMove,
    goToFirst,
    goToPrev,
    goToNext,
    goToLast,
  };
}
