import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadGames, deleteGame } from '../../storage/local';
import Spinner from '../Spinner';
import ConfirmDialog from '../ConfirmDialog';
import type { LocalGame } from '../../engine/types';

export default function GameList() {
  const navigate = useNavigate();
  const [games, setGames] = useState<LocalGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LocalGame | null>(null);

  useEffect(() => {
    loadGames()
      .then((loaded) => {
        setGames(loaded);
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load games');
        setLoading(false);
      });
  }, []);

  const handleOpenGame = (game: LocalGame) => {
    if (game.status === 'recording') {
      navigate(`/record/${game.id}`);
    } else {
      navigate(`/replay/${game.id}`);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, game: LocalGame) => {
    e.stopPropagation();
    setDeleteTarget(game);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteGame(deleteTarget.id);
      setGames((prev) => prev.filter((g) => g.id !== deleteTarget.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete game');
    }
    setDeleteTarget(null);
  };

  const handleCancelDelete = () => {
    setDeleteTarget(null);
  };

  const formatDate = (isoDate: string): string => {
    return new Date(isoDate).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="text-center py-12 text-text-muted">
        <div className="flex justify-center mb-4">
          <Spinner size="sm" />
        </div>
        <span className="text-sm">Loading games...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-5 bg-error-bg text-error rounded-2xl text-center text-sm font-medium">
        {error}
      </div>
    );
  }

  if (games.length === 0) {
    return (
      <div className="text-center py-12">
        <div
          className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-hover-bg flex items-center justify-center"
          style={{ animation: 'fadeIn 0.4s ease-out' }}
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-text-muted opacity-50"
          >
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </div>
        <p className="text-text-secondary font-medium mb-1">No saved games yet</p>
        <p className="text-sm text-text-muted">Start a new game to begin</p>
      </div>
    );
  }

  return (
    <div className="game-list" aria-label="Saved games list">
      <h2 className="text-xs font-semibold text-text-muted uppercase tracking-[0.15em] mb-4 text-center">
        Your Games
      </h2>
      <div className="card overflow-hidden">
        {games.map((game, index) => (
          <div
            key={game.id}
            onClick={() => handleOpenGame(game)}
            role="button"
            tabIndex={0}
            aria-label={`Open game: ${game.title ?? `${game.boardSize}×${game.boardSize} Game`}`}
            onKeyDown={(e) => e.key === 'Enter' && handleOpenGame(game)}
            className={`group flex justify-between items-center cursor-pointer transition-all duration-200 hover:bg-hover-bg ${
              index !== games.length - 1 ? 'border-b border-border' : ''
            }`}
            style={{
              padding: '16px',
              animation: `slideUp 0.4s ease-out ${index * 0.05}s both`,
            }}
          >
            <div className="flex items-center gap-4 min-w-0">
              {/* Board size indicator */}
              <div
                className="relative w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
                style={{
                  background:
                    'linear-gradient(145deg, var(--color-board-light) 0%, var(--color-board) 100%)',
                  boxShadow: '0 4px 12px rgba(212, 168, 75, 0.25)',
                }}
              >
                <span
                  className="text-sm font-semibold text-white"
                  style={{ textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}
                >
                  {game.boardSize}
                </span>
                {/* Grid lines decoration */}
                <div className="absolute inset-2 opacity-20">
                  <div className="absolute top-1/2 left-0 right-0 h-px bg-white" />
                  <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white" />
                </div>
              </div>

              {/* Game info */}
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-medium text-text-primary truncate">
                  {game.title ?? `${game.boardSize}×${game.boardSize} Game`}
                </span>
                <div className="flex items-center gap-2 text-sm text-text-muted flex-wrap">
                  <span>{game.moves.length} moves</span>
                  <span className="opacity-30">·</span>
                  <span>{formatDate(game.updatedAt)}</span>
                  {game.status === 'completed' && <span className="badge badge-success">Done</span>}
                  {game.isShared && <span className="badge badge-accent">Shared</span>}
                </div>
              </div>
            </div>

            {/* Delete button */}
            <button
              onClick={(e) => handleDeleteClick(e, game)}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-text-muted opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-error-bg hover:text-error"
              title="Delete game"
              aria-label={`Delete game: ${game.title ?? `${game.boardSize}×${game.boardSize} Game`}`}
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
        ))}
      </div>

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title="Delete Game"
        message={`Are you sure you want to delete "${deleteTarget?.title ?? `${deleteTarget?.boardSize}×${deleteTarget?.boardSize} Game`}"? This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
