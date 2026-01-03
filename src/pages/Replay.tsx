import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Board from '../components/Board';
import PageLayout from '../components/PageLayout';
import PageHeader from '../components/PageHeader';
import ErrorScreen from '../components/ErrorScreen';
import Spinner from '../components/Spinner';
import ReplayControls from '../components/Controls/ReplayControls';
import { useReplay } from '../hooks/useReplay';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';
import { loadGame } from '../storage/local';
import type { LocalGame } from '../engine/types';

export default function Replay() {
  const navigate = useNavigate();
  const { gameId } = useParams<{ gameId: string }>();
  const [game, setGame] = useState<LocalGame | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!gameId) {
      navigate('/', { replace: true });
      return;
    }

    loadGame(gameId)
      .then((loaded) => {
        if (loaded) {
          setGame(loaded);
        } else {
          setError('Game not found');
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load game');
        setLoading(false);
      });
  }, [gameId, navigate]);

  if (loading) {
    return (
      <div className="replay-page flex flex-col items-center justify-center h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <Spinner size="lg" />
          <p className="text-text-secondary">Loading game...</p>
        </div>
      </div>
    );
  }

  if (error || !game) {
    return (
      <ErrorScreen
        title="Game Not Found"
        message={error ?? 'The requested game could not be found.'}
      />
    );
  }

  return <ReplayContent game={game} />;
}

function ReplayContent({ game }: { game: LocalGame }) {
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
    <PageLayout className="replay-page">
      <PageHeader
        title={game.title ?? `${game.boardSize}×${game.boardSize} Game`}
        subtitle={`${game.moves.length} moves • ${new Date(game.createdAt).toLocaleDateString()}`}
        badge={game.status === 'completed' ? { text: 'Completed', variant: 'success' } : undefined}
      />

      <div className="replay-content page-content" style={{ marginTop: '8px' }}>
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
