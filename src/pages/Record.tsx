import { useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Board from '../components/Board';
import PageLayout from '../components/PageLayout';
import PageHeader from '../components/PageHeader';
import GameControls from '../components/Controls/GameControls';
import { useGame } from '../hooks/useGame';
import { useAutoSave } from '../hooks/useAutoSave';
import { loadGame } from '../storage/local';
import type { BoardSize } from '../engine/types';

export default function Record() {
  const navigate = useNavigate();
  const { size, gameId } = useParams<{ size?: string; gameId?: string }>();
  const boardSize = (parseInt(size ?? '19', 10) || 19) as BoardSize;

  const {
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
    loadGame: loadGameToState,
    clearError,
    viewMoveIndex,
    totalMoves,
    isViewingHistory,
    goToFirst,
    goToPrev,
    goToNext,
    goToLast,
  } = useGame(boardSize);

  useAutoSave(game);

  useEffect(() => {
    if (gameId) {
      loadGame(gameId)
        .then((loaded) => {
          if (loaded) {
            loadGameToState(loaded);
          } else {
            navigate('/', { replace: true });
          }
        })
        .catch(() => {
          navigate('/', { replace: true });
        });
    } else if (size) {
      const validSize = [9, 13, 19].includes(boardSize) ? boardSize : 19;
      newGame(validSize as BoardSize);
    }
  }, [gameId, size, boardSize, loadGameToState, navigate, newGame]);

  const handleSave = useCallback(() => {
    navigate('/');
  }, [navigate]);

  const handleGameShared = useCallback((_shareId: string, _ownerToken: string) => {
    // Game share status is updated in storage by ShareButton
  }, []);

  return (
    <PageLayout className="record-page">
      <PageHeader
        title={game.title ?? `${game.boardSize}×${game.boardSize} Game`}
        subtitle="Recording mode"
        badge={isOver ? { text: 'Game Over', variant: 'error' } : undefined}
      />

      {error && (
        <div
          className="flex items-center justify-between mx-6 mt-4 p-4 bg-error-bg text-error rounded-lg"
          role="alert"
        >
          <span>{error}</span>
          <button
            onClick={clearError}
            className="dismiss-btn ml-4 bg-transparent border-none text-error text-xl leading-none cursor-pointer hover:opacity-70"
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      <div className="record-content page-content" style={{ marginTop: '8px' }}>
        <div className="board-container-wrapper">
          <Board
            boardState={boardState}
            boardSize={game.boardSize}
            onIntersectionClick={placeStone}
            disabled={isOver || isViewingHistory}
            lastMove={lastMove}
            currentPlayer={currentPlayer}
          />
        </div>
        <GameControls
          currentPlayer={currentPlayer}
          moveNumber={boardState.moveNumber}
          captures={boardState.captures}
          isGameOver={isOver}
          onPass={passMove}
          onResign={resignGame}
          onSave={handleSave}
          totalMoves={totalMoves}
          viewMoveIndex={viewMoveIndex}
          isViewingHistory={isViewingHistory}
          onFirst={goToFirst}
          onPrev={goToPrev}
          onNext={goToNext}
          onLast={goToLast}
          game={game}
          onGameShared={handleGameShared}
        />
      </div>
    </PageLayout>
  );
}
