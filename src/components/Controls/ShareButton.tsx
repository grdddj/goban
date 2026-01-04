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
    <div className="flex flex-col" style={{ gap: '12px' }}>
      <button
        onClick={handleShare}
        disabled={loading}
        className={`btn ${game.isShared ? 'btn-success' : 'btn-primary'} flex items-center justify-center gap-2`}
        title={game.isShared ? 'Copy share link' : 'Share this game'}
        aria-label={game.isShared ? 'Copy share link' : 'Share game'}
      >
        {loading ? (
          <>
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>Sharing...</span>
          </>
        ) : game.isShared ? (
          <>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </>
        ) : (
          <>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <span>Share Game</span>
          </>
        )}
      </button>

      {shareUrl && (
        <div className="relative">
          <input
            type="text"
            value={shareUrl}
            readOnly
            onClick={(e) => e.currentTarget.select()}
            className="input text-sm pr-10"
            aria-label="Share URL"
          />
          <button
            onClick={() => copyToClipboard(shareUrl)}
            className="absolute top-1/2 -translate-y-1/2 rounded-lg text-text-muted hover:text-text-primary hover:bg-border transition-colors"
            style={{ right: '8px', padding: '6px' }}
            title="Copy link"
            aria-label="Copy URL to clipboard"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
            </svg>
          </button>
        </div>
      )}

      {error && <div className="text-error text-sm text-center">{error}</div>}
    </div>
  );
}
