import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GameList from '../components/GameList';
import type { BoardSize } from '../engine/types';

const BOARD_SIZES: { size: BoardSize; label: string; kanji: string; desc: string }[] = [
  { size: 9, label: '9×9', kanji: '九', desc: 'Quick game' },
  { size: 13, label: '13×13', kanji: '十三', desc: 'Medium' },
  { size: 19, label: '19×19', kanji: '十九', desc: 'Traditional' },
];

export default function Home() {
  const navigate = useNavigate();
  const [showNewGame, setShowNewGame] = useState(false);

  const handleNewGame = (size: BoardSize) => {
    navigate(`/record/new/${size}`);
  };

  return (
    <div className="home-page min-h-screen bg-background relative overflow-hidden">
      {/* Decorative elements */}
      <div
        className="absolute top-0 right-0 w-96 h-96 opacity-[0.03] pointer-events-none"
        style={{
          background: 'radial-gradient(circle at center, var(--color-board) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute bottom-0 left-0 w-64 h-64 opacity-[0.02] pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, var(--color-text-primary) 0%, transparent 70%)',
        }}
      />

      <div className="relative flex justify-center px-5 py-12 md:py-16 lg:py-20">
        <div className="w-full max-w-lg">
          {/* Header */}
          <header
            className="flex flex-col items-center text-center mb-14"
            style={{ animation: 'slideUp 0.6s ease-out' }}
          >
            {/* Logo mark */}
            <div className="relative mb-8">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center"
                style={{
                  background:
                    'linear-gradient(145deg, var(--color-board-light) 0%, var(--color-board) 100%)',
                  boxShadow: `
                    0 8px 32px rgba(212, 168, 75, 0.3),
                    0 2px 8px rgba(212, 168, 75, 0.2),
                    inset 0 1px 0 rgba(255, 255, 255, 0.3)
                  `,
                }}
              >
                {/* Stone representation */}
                <div className="relative">
                  <div
                    className="w-5 h-5 rounded-full bg-black-stone absolute -left-1 -top-1"
                    style={{
                      boxShadow:
                        'inset 0 -2px 4px rgba(255,255,255,0.15), 0 2px 4px rgba(0,0,0,0.3)',
                    }}
                  />
                  <div
                    className="w-5 h-5 rounded-full bg-white-stone relative left-2 top-2"
                    style={{
                      boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.15)',
                    }}
                  />
                </div>
              </div>
              {/* Subtle glow */}
              <div
                className="absolute inset-0 rounded-2xl opacity-50 blur-xl -z-10"
                style={{ background: 'var(--color-board)' }}
              />
            </div>

            <h1
              className="text-5xl md:text-6xl font-medium text-text-primary mb-4 tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Goban
            </h1>
            <p className="text-text-secondary text-lg leading-relaxed max-w-xs">
              Record, replay, and share your Go games
            </p>
          </header>

          {/* New Game Section */}
          <section className="mb-12" style={{ animation: 'slideUp 0.6s ease-out 0.1s both' }}>
            {!showNewGame ? (
              <button
                onClick={() => setShowNewGame(true)}
                className="btn btn-primary w-full py-4 text-base"
                aria-label="Start new game"
              >
                <span className="flex items-center justify-center gap-2">
                  <span className="text-lg opacity-70">+</span>
                  <span>New Game</span>
                </span>
              </button>
            ) : (
              <div
                className="card"
                style={{ animation: 'scaleIn 0.25s ease-out', padding: '24px' }}
              >
                <h3 className="text-center text-xs font-semibold text-text-muted uppercase tracking-[0.15em] mb-6">
                  Select Board Size
                </h3>
                <div className="grid grid-cols-3 gap-3 mb-5">
                  {BOARD_SIZES.map(({ size, label, kanji, desc }) => (
                    <button
                      key={size}
                      onClick={() => handleNewGame(size)}
                      className="group relative flex flex-col items-center bg-hover-bg rounded-xl cursor-pointer transition-all duration-200 hover:bg-background-warm border-2 border-transparent hover:border-board"
                      style={{ padding: '20px 12px' }}
                      aria-label={`Create ${label} board game`}
                    >
                      <span
                        className="text-2xl text-text-muted mb-1 transition-colors group-hover:text-board"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {kanji}
                      </span>
                      <span className="text-sm font-semibold text-text-primary">{label}</span>
                      <span className="text-xs text-text-muted mt-1">{desc}</span>
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setShowNewGame(false)}
                  className="btn btn-ghost w-full py-2.5 text-sm"
                  aria-label="Cancel new game selection"
                >
                  Cancel
                </button>
              </div>
            )}
          </section>

          {/* Game List */}
          <div style={{ animation: 'slideUp 0.6s ease-out 0.2s both' }}>
            <GameList />
          </div>
        </div>
      </div>
    </div>
  );
}
