import NavigationButtons from '../NavigationButtons';

interface ReplayControlsProps {
  currentMove: number;
  totalMoves: number;
  onFirst: () => void;
  onPrev: () => void;
  onNext: () => void;
  onLast: () => void;
  onJumpToMove: (move: number) => void;
}

export default function ReplayControls({
  currentMove,
  totalMoves,
  onFirst,
  onPrev,
  onNext,
  onLast,
  onJumpToMove,
}: ReplayControlsProps) {
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onJumpToMove(parseInt(e.target.value, 10));
  };

  return (
    <div
      className="replay-controls control-panel"
      style={{
        padding: '16px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.05)',
      }}
    >
      {/* Header */}
      <div className="text-center pb-4 border-b border-border">
        <div className="text-sm text-text-secondary uppercase tracking-wide mb-1">Replay Mode</div>
        <div className="text-2xl font-semibold text-text-primary">
          Move {currentMove}
          <span className="text-text-secondary font-normal"> / {totalMoves}</span>
        </div>
      </div>

      {/* Navigation buttons */}
      <NavigationButtons
        onFirst={onFirst}
        onPrev={onPrev}
        onNext={onNext}
        onLast={onLast}
        canGoBack={currentMove > 0}
        canGoForward={currentMove < totalMoves}
        size="lg"
      />

      {/* Slider */}
      <div className="px-2">
        <input
          type="range"
          min={0}
          max={totalMoves}
          value={currentMove}
          onChange={handleSliderChange}
          aria-label="Jump to move"
          className="w-full h-3 rounded-full bg-border/50 outline-none cursor-pointer accent-text-primary"
        />
      </div>
    </div>
  );
}
