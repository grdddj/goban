import type { LocalGame } from '../../engine/types';
import ShareButton from './ShareButton';
import NavigationButtons from '../NavigationButtons';

interface GameControlsProps {
  currentPlayer: 'black' | 'white';
  moveNumber: number;
  captures: { black: number; white: number };
  isGameOver: boolean;
  onPass: () => void;
  onResign: () => void;
  onSave?: () => void;
  totalMoves?: number;
  viewMoveIndex?: number;
  isViewingHistory?: boolean;
  onFirst?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onLast?: () => void;
  game?: LocalGame;
  onGameShared?: (shareId: string, ownerToken: string) => void;
}

export default function GameControls({
  currentPlayer,
  moveNumber: _moveNumber,
  captures,
  isGameOver,
  onPass,
  onResign,
  onSave,
  totalMoves = 0,
  viewMoveIndex = 0,
  isViewingHistory = false,
  onFirst,
  onPrev,
  onNext,
  onLast,
  game,
  onGameShared,
}: GameControlsProps) {
  const hasNavigation = onFirst && onPrev && onNext && onLast && totalMoves > 0;

  return (
    <div className="game-controls control-panel" style={{ padding: '20px' }}>
      {/* Game Status Header */}
      <div className="border-b border-border" style={{ paddingBottom: '20px' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="relative">
            <span
              className={`block w-7 h-7 rounded-full ${currentPlayer === 'black' ? 'bg-black-stone' : 'bg-white-stone'}`}
              style={{
                boxShadow:
                  currentPlayer === 'black'
                    ? 'inset 0 -3px 6px rgba(255,255,255,0.15), 0 2px 6px rgba(0,0,0,0.3)'
                    : 'inset 0 -3px 6px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)',
              }}
              aria-label={`${currentPlayer} to play`}
            />
            {!isGameOver && !isViewingHistory && (
              <span
                className="absolute -right-0.5 -top-0.5 w-2.5 h-2.5 rounded-full bg-accent"
                style={{ animation: 'pulse-subtle 2s ease-in-out infinite' }}
              />
            )}
          </div>
          <div>
            <span
              className="text-lg font-medium block"
              style={{ fontFamily: 'var(--font-display)' }}
              aria-label="Game status"
            >
              {isGameOver
                ? 'Game Over'
                : isViewingHistory
                  ? 'Reviewing'
                  : `${currentPlayer.charAt(0).toUpperCase()}${currentPlayer.slice(1)} to play`}
            </span>
          </div>
        </div>
        <div className="flex gap-5 text-sm text-text-muted" aria-label="Move counter">
          <div className="flex items-center gap-1.5">
            <span className="text-text-secondary font-medium">{viewMoveIndex}</span>
            <span className="opacity-50">/</span>
            <span>{totalMoves}</span>
            <span className="ml-1 opacity-60">moves</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-black-stone inline-block" />
              <span className="font-medium text-text-secondary">{captures.black}</span>
            </span>
            <span className="opacity-30">·</span>
            <span className="flex items-center gap-1">
              <span
                className="w-3 h-3 rounded-full bg-white-stone inline-block"
                style={{ boxShadow: '0 0 0 1px rgba(0,0,0,0.1)' }}
              />
              <span className="font-medium text-text-secondary">{captures.white}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      {hasNavigation && (
        <div className="py-1">
          <NavigationButtons
            onFirst={onFirst}
            onPrev={onPrev}
            onNext={onNext}
            onLast={onLast}
            canGoBack={viewMoveIndex > 0}
            canGoForward={viewMoveIndex < totalMoves}
            size="md"
          />
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-2.5">
        <button
          onClick={onPass}
          disabled={isGameOver || isViewingHistory}
          title="Pass your turn"
          aria-label="Pass turn"
          className="btn btn-secondary"
        >
          Pass
        </button>
        <button
          onClick={onResign}
          disabled={isGameOver || isViewingHistory}
          title="Resign the game"
          aria-label="Resign game"
          className="btn btn-danger"
        >
          Resign
        </button>
        {onSave && (
          <button
            onClick={onSave}
            title="Save game"
            aria-label="Save and exit"
            className="btn btn-primary"
          >
            Save & Exit
          </button>
        )}
      </div>

      {/* Share Button */}
      {game && onGameShared && totalMoves > 0 && (
        <div className="border-t border-border" style={{ paddingTop: '20px' }}>
          <ShareButton game={game} onShared={onGameShared} />
        </div>
      )}
    </div>
  );
}
