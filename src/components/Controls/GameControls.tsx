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
    <div
      className="game-controls control-panel"
      style={{
        padding: '16px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.05)',
      }}
    >
      {/* Game Status Header */}
      <div className="pb-4 border-b border-border">
        <div className="flex items-center gap-3 mb-3">
          <span
            className={`w-6 h-6 rounded-full ${currentPlayer === 'black' ? 'bg-black-stone' : 'bg-white-stone'}`}
            style={{
              boxShadow:
                currentPlayer === 'black'
                  ? 'inset 0 -2px 4px rgba(255,255,255,0.2), 0 2px 4px rgba(0,0,0,0.3)'
                  : 'inset 0 -2px 4px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.2)',
            }}
            aria-label={`${currentPlayer} to play`}
          />
          <span className="text-lg font-medium">
            {isGameOver
              ? 'Game Over'
              : isViewingHistory
                ? 'Viewing history'
                : `${currentPlayer.charAt(0).toUpperCase()}${currentPlayer.slice(1)} to play`}
          </span>
        </div>
        <div className="text-sm text-text-secondary flex gap-4">
          <span>
            Move: {viewMoveIndex} / {totalMoves}
          </span>
          <span>
            Captures: B {captures.black} · W {captures.white}
          </span>
        </div>
      </div>

      {/* Navigation */}
      {hasNavigation && (
        <NavigationButtons
          onFirst={onFirst}
          onPrev={onPrev}
          onNext={onNext}
          onLast={onLast}
          canGoBack={viewMoveIndex > 0}
          canGoForward={viewMoveIndex < totalMoves}
          size="md"
        />
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-2">
        <button
          onClick={onPass}
          disabled={isGameOver || isViewingHistory}
          title="Pass your turn"
          className="px-4 py-3 bg-hover-bg border-2 border-transparent rounded-lg cursor-pointer font-medium hover:border-text-primary hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-transparent disabled:hover:bg-hover-bg"
        >
          Pass
        </button>
        <button
          onClick={onResign}
          disabled={isGameOver || isViewingHistory}
          title="Resign the game"
          className="px-4 py-3 bg-error-bg border-2 border-transparent text-error rounded-lg cursor-pointer font-medium hover:border-error transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-transparent"
        >
          Resign
        </button>
        {onSave && (
          <button
            onClick={onSave}
            title="Save game"
            className="px-4 py-3 bg-text-primary text-white border-2 border-text-primary rounded-lg cursor-pointer font-medium hover:bg-[#333] hover:border-[#333] transition-colors"
          >
            Save & Exit
          </button>
        )}
      </div>

      {/* Share Button */}
      {game && onGameShared && totalMoves > 0 && (
        <div className="pt-4 border-t border-border">
          <ShareButton game={game} onShared={onGameShared} />
        </div>
      )}
    </div>
  );
}
