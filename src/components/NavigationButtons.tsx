interface NavigationButtonsProps {
  onFirst: () => void;
  onPrev: () => void;
  onNext: () => void;
  onLast: () => void;
  canGoBack: boolean;
  canGoForward: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-10 h-10 text-base gap-1.5',
  md: 'w-12 h-12 text-lg gap-2',
  lg: 'w-14 h-14 text-xl gap-3',
};

export default function NavigationButtons({
  onFirst,
  onPrev,
  onNext,
  onLast,
  canGoBack,
  canGoForward,
  size = 'md',
}: NavigationButtonsProps) {
  const buttonClass = `flex items-center justify-center rounded-xl bg-hover-bg border-2 border-transparent cursor-pointer hover:border-text-primary hover:bg-white transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:border-transparent disabled:hover:bg-hover-bg`;
  const sizeClass = sizeClasses[size].split(' ').slice(0, 3).join(' ');
  const gapClass = sizeClasses[size].split(' ').slice(3).join(' ');

  return (
    <div className={`navigation-buttons flex justify-center ${gapClass}`}>
      <button
        onClick={onFirst}
        disabled={!canGoBack}
        className={`${buttonClass} ${sizeClass}`}
        title="First move"
        aria-label="First move"
      >
        ⏮
      </button>
      <button
        onClick={onPrev}
        disabled={!canGoBack}
        className={`${buttonClass} ${sizeClass}`}
        title="Previous move"
        aria-label="Previous move"
      >
        ◀
      </button>
      <button
        onClick={onNext}
        disabled={!canGoForward}
        className={`${buttonClass} ${sizeClass}`}
        title="Next move"
        aria-label="Next move"
      >
        ▶
      </button>
      <button
        onClick={onLast}
        disabled={!canGoForward}
        className={`${buttonClass} ${sizeClass}`}
        title="Last move"
        aria-label="Last move"
      >
        ⏭
      </button>
    </div>
  );
}
