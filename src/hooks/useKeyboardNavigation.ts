import { useCallback, useEffect } from 'react';

interface NavigationCallbacks {
  goToFirst: () => void;
  goToLast: () => void;
  goToPrev: () => void;
  goToNext: () => void;
}

export function useKeyboardNavigation({
  goToFirst,
  goToLast,
  goToPrev,
  goToNext,
}: NavigationCallbacks): void {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          goToPrev();
          break;
        case 'ArrowRight':
          e.preventDefault();
          goToNext();
          break;
        case 'Home':
          e.preventDefault();
          goToFirst();
          break;
        case 'End':
          e.preventDefault();
          goToLast();
          break;
      }
    },
    [goToPrev, goToNext, goToFirst, goToLast]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
