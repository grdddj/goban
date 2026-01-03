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
      <div className="text-center py-10 text-text-secondary">
        <div className="flex justify-center mb-3">
          <Spinner size="sm" />
        </div>
        Loading games...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-5 bg-error-bg text-error rounded-2xl text-center font-medium">{error}</div>
    );
  }

  if (games.length === 0) {
    return (
      <div className="text-center py-10">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#f0f0f0] flex items-center justify-center">
          <span className="text-2xl opacity-40">♟</span>
        </div>
        <p className="text-text-secondary font-medium mb-1">No saved games yet</p>
        <p className="text-sm text-text-secondary opacity-70">Start a new game to begin!</p>
      </div>
    );
  }

  return (
    <div className="game-list">
      <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-4 text-center">
        Saved Games
      </h2>
      <div
        className="bg-white rounded-2xl overflow-hidden"
        style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}
      >
        {games.map((game, index) => (
          <div
            key={game.id}
            onClick={() => handleOpenGame(game)}
            className={`flex justify-between items-center px-4 py-4 cursor-pointer hover:bg-[#fafafa] transition-all active:bg-[#f5f5f5] ${
              index !== games.length - 1 ? 'border-b border-[#f0f0f0]' : ''
            }`}
          >
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#e8c76a] to-[#c9a24a] flex items-center justify-center flex-shrink-0"
                style={{ boxShadow: '0 4px 12px rgba(201, 162, 74, 0.3)' }}
              >
                <span className="text-sm font-bold text-white drop-shadow-sm">
                  {game.boardSize}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-semibold text-text-primary">
                  {game.title ?? `${game.boardSize}×${game.boardSize} Game`}
                </span>
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                  <span>{game.moves.length} moves</span>
                  <span className="opacity-40">•</span>
                  <span>{formatDate(game.updatedAt)}</span>
                  {game.status === 'completed' && (
                    <span className="px-1.5 py-0.5 text-xs font-medium bg-success-bg text-success rounded">
                      Done
                    </span>
                  )}
                  {game.isShared && (
                    <span className="px-1.5 py-0.5 text-xs font-medium bg-blue-50 text-blue-600 rounded">
                      Shared
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={(e) => handleDeleteClick(e, game)}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-xl text-[#bbb] hover:bg-error-bg hover:text-error transition-all"
              title="Delete game"
            >
              ×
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
