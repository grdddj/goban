import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Board from '../components/Board';
import PageLayout from '../components/PageLayout';
import PageHeader from '../components/PageHeader';
import ErrorScreen from '../components/ErrorScreen';
import Spinner from '../components/Spinner';
import ReplayControls from '../components/Controls/ReplayControls';
import { useReplay } from '../hooks/useReplay';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';
import { getSharedGame } from '../storage/api';
import type { SharedGame, Game } from '../engine/types';

export default function Shared() {
  const { shareId } = useParams<{ shareId: string }>();
  const [game, setGame] = useState<SharedGame | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!shareId) {
      setError('Invalid share link');
      setLoading(false);
      return;
    }

    getSharedGame(shareId)
      .then((sharedGame) => {
        setGame(sharedGame);
        setLoading(false);
      })
      .catch((err) => {
        if (err.status === 404) {
          setError('Game not found. The share link may have been revoked.');
        } else {
          setError(err.message ?? 'Failed to load game');
        }
        setLoading(false);
      });
  }, [shareId]);

  if (loading) {
    return (
      <div className="shared-page flex flex-col items-center justify-center h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <Spinner size="lg" />
          <p className="text-text-secondary">Loading shared game...</p>
        </div>
      </div>
    );
  }

  if (error || !game) {
    return (
      <ErrorScreen
        title="Game Not Found"
        message={error ?? 'The requested game could not be found.'}
        actionLabel="Go to Home"
      />
    );
  }

  const gameForReplay: Game = {
    id: game.shareId,
    boardSize: game.boardSize,
    moves: game.moves,
    createdAt: game.createdAt,
    updatedAt: game.createdAt,
    status: 'completed',
  };
  if (game.title !== undefined) {
    gameForReplay.title = game.title;
  }
  if (game.description !== undefined) {
    gameForReplay.description = game.description;
  }

  return <SharedContent game={gameForReplay} />;
}

function SharedContent({ game }: { game: Game }) {
  const {
    currentMove,
    totalMoves,
    boardState,
    lastMove,
    goToMove,
    goToFirst,
    goToLast,
    goToNext,
    goToPrev,
  } = useReplay(game);

  useKeyboardNavigation({ goToFirst, goToLast, goToPrev, goToNext });

  return (
    <PageLayout className="shared-page">
      <PageHeader
        title={game.title ?? `${game.boardSize}x${game.boardSize} Shared Game`}
        backLabel="Home"
        badge={{ text: 'Shared', variant: 'success' }}
      />

      {game.description && (
        <div
          className="bg-hover-bg border border-border rounded-xl text-text-secondary"
          style={{ marginTop: '8px', padding: '12px 16px' }}
        >
          {game.description}
        </div>
      )}

      <div className="shared-content page-content" style={{ marginTop: '8px' }}>
        <div className="board-container-wrapper">
          <Board boardState={boardState} boardSize={game.boardSize} disabled lastMove={lastMove} />
        </div>
        <ReplayControls
          currentMove={currentMove}
          totalMoves={totalMoves}
          onFirst={goToFirst}
          onPrev={goToPrev}
          onNext={goToNext}
          onLast={goToLast}
          onJumpToMove={goToMove}
        />
      </div>
    </PageLayout>
  );
}
