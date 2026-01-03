import { useState } from 'react';
import type { LocalGame } from '../../engine/types';
import { shareGame } from '../../storage/api';
import { updateGameShareStatus } from '../../storage/local';

interface ShareButtonProps {
  game: LocalGame;
  onShared: (shareId: string, ownerToken: string) => void;
}

export default function ShareButton({ game, onShared }: ShareButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(
    game.isShared && game.shareId ? `${window.location.origin}/g/${game.shareId}` : null
  );
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    if (game.isShared && shareUrl) {
      await copyToClipboard(shareUrl);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await shareGame(game);
      await updateGameShareStatus(game.id, result.shareId, result.ownerToken);
      setShareUrl(result.url);
      onShared(result.shareId, result.ownerToken);
      await copyToClipboard(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to share game');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Failed to copy to clipboard');
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handleShare}
        disabled={loading}
        className={`px-4 py-2.5 rounded-lg cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.97] ${
          game.isShared
            ? 'bg-gradient-to-r from-success to-[#4caf50] text-white hover:from-[#2e7d32] hover:to-[#43a047]'
            : 'bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] text-white hover:from-[#4338ca] hover:to-[#6d28d9]'
        }`}
        style={{
          boxShadow: game.isShared
            ? '0 4px 14px rgba(56, 142, 60, 0.4)'
            : '0 4px 14px rgba(79, 70, 229, 0.4)',
        }}
        title={game.isShared ? 'Copy share link' : 'Share this game'}
      >
        {loading ? 'Sharing...' : game.isShared ? '✓ Copy Link' : '↗ Share'}
      </button>

      {copied && <span className="text-success text-sm text-center">Copied!</span>}

      {shareUrl && (
        <div className="mt-1">
          <input
            type="text"
            value={shareUrl}
            readOnly
            onClick={(e) => e.currentTarget.select()}
            className="w-full p-2 text-sm border border-border rounded bg-[#f9f9f9]"
          />
        </div>
      )}

      {error && <div className="text-error text-sm">{error}</div>}
    </div>
  );
}
