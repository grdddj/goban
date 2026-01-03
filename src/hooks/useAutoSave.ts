import { useEffect, useRef, useCallback } from 'react';
import type { LocalGame } from '../engine/types';
import { saveGame } from '../storage/local';

const AUTO_SAVE_INTERVAL = 30000;
const DEBOUNCE_DELAY = 500;

export function useAutoSave(game: LocalGame) {
  const lastSavedRef = useRef<string>('');
  const debounceTimeoutRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const save = useCallback(async () => {
    if (game.moves.length === 0) {
      return;
    }

    const gameJson = JSON.stringify(game);
    if (gameJson === lastSavedRef.current) {
      return;
    }

    try {
      await saveGame(game);
      lastSavedRef.current = gameJson;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Auto-save failed:', error);
    }
  }, [game]);

  useEffect(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = window.setTimeout(() => {
      void save();
    }, DEBOUNCE_DELAY);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [save]);

  useEffect(() => {
    intervalRef.current = window.setInterval(() => {
      void save();
    }, AUTO_SAVE_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [save]);

  useEffect(() => {
    return () => {
      void save();
    };
  }, [save]);
}
