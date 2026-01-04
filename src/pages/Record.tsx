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
          className="flex items-center justify-between mt-3 p-4 bg-error-bg text-error rounded-xl border border-error/20"
          role="alert"
          style={{ animation: 'slideUp 0.3s ease-out' }}
        >
          <span className="text-sm font-medium">{error}</span>
          <button
            onClick={clearError}
            className="ml-4 p-1 rounded-lg hover:bg-error/10 transition-colors"
            aria-label="Dismiss error"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}

      <div className="record-content page-content" style={{ marginTop: '12px' }}>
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
