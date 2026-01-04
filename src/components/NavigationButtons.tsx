interface NavigationButtonsProps {
  onFirst: () => void;
  onPrev: () => void;
  onNext: () => void;
  onLast: () => void;
  canGoBack: boolean;
  canGoForward: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const sizeConfig = {
  sm: { button: 'w-10 h-10', icon: 14, gap: 'gap-1.5' },
  md: { button: 'w-11 h-11', icon: 16, gap: 'gap-2' },
  lg: { button: 'w-14 h-14', icon: 20, gap: 'gap-3' },
};

interface NavIconProps {
  type: 'first' | 'prev' | 'next' | 'last';
  size: number;
}

function NavIcon({ type, size }: NavIconProps) {
  const icons = {
    first: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="11 17 6 12 11 7" />
        <polyline points="18 17 13 12 18 7" />
      </svg>
    ),
    prev: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="15 18 9 12 15 6" />
      </svg>
    ),
    next: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="9 18 15 12 9 6" />
      </svg>
    ),
    last: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="13 17 18 12 13 7" />
        <polyline points="6 17 11 12 6 7" />
      </svg>
    ),
  };
  return icons[type];
}

export default function NavigationButtons({
  onFirst,
  onPrev,
  onNext,
  onLast,
  canGoBack,
  canGoForward,
  size = 'md',
}: NavigationButtonsProps) {
  const config = sizeConfig[size];
  const buttonClass = `flex items-center justify-center rounded-xl bg-hover-bg border border-border text-text-secondary cursor-pointer transition-all duration-200 hover:bg-surface hover:border-border-strong hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-hover-bg disabled:hover:border-border disabled:hover:text-text-secondary active:scale-95`;

  return (
    <div className={`navigation-buttons flex justify-center ${config.gap}`}>
      <button
        onClick={onFirst}
        disabled={!canGoBack}
        className={`${buttonClass} ${config.button}`}
        title="First move"
        aria-label="First move"
      >
        <NavIcon type="first" size={config.icon} />
      </button>
      <button
        onClick={onPrev}
        disabled={!canGoBack}
        className={`${buttonClass} ${config.button}`}
        title="Previous move"
        aria-label="Previous move"
      >
        <NavIcon type="prev" size={config.icon} />
      </button>
      <button
        onClick={onNext}
        disabled={!canGoForward}
        className={`${buttonClass} ${config.button}`}
        title="Next move"
        aria-label="Next move"
      >
        <NavIcon type="next" size={config.icon} />
      </button>
      <button
        onClick={onLast}
        disabled={!canGoForward}
        className={`${buttonClass} ${config.button}`}
        title="Last move"
        aria-label="Last move"
      >
        <NavIcon type="last" size={config.icon} />
      </button>
    </div>
  );
}
