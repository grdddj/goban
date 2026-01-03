import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GameList from '../components/GameList';
import type { BoardSize } from '../engine/types';

const BOARD_SIZES: { size: BoardSize; label: string; desc: string }[] = [
  { size: 9, label: '9x9', desc: 'Quick game' },
  { size: 13, label: '13x13', desc: 'Medium' },
  { size: 19, label: '19x19', desc: 'Standard' },
];

export default function Home() {
  const navigate = useNavigate();
  const [showNewGame, setShowNewGame] = useState(false);

  const handleNewGame = (size: BoardSize) => {
    navigate(`/record/new/${size}`);
  };

  return (
    <div
      className="home-page min-h-screen bg-gradient-to-b from-background to-[#e8e4df]"
      style={{ padding: '8px' }}
    >
      <div className="flex justify-center" style={{ padding: '40px 8px 32px' }}>
        <div className="w-full max-w-md">
          {/* Header */}
          <header className="flex flex-col items-center text-center mb-10">
            <div
              className="w-20 h-20 mb-5 rounded-2xl bg-gradient-to-br from-[#e8c76a] to-[#c9a24a] flex items-center justify-center"
              style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
            >
              <div className="w-4 h-4 rounded-full bg-[#1a1a1a] shadow-md" />
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-text-primary mb-3 tracking-tight">
              Goban
            </h1>
            <p className="text-text-secondary text-lg">Record, replay, and share your Go games</p>
          </header>

          {/* New Game Section */}
          <section className="mb-10">
            {!showNewGame ? (
              <button
                onClick={() => setShowNewGame(true)}
                className="w-full py-4 text-lg font-semibold bg-gradient-to-r from-[#1a1a1a] to-[#333] text-white rounded-2xl cursor-pointer hover:from-[#333] hover:to-[#444] transition-all active:scale-[0.98]"
                style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}
              >
                + New Game
              </button>
            ) : (
              <div
                className="bg-white rounded-2xl"
                style={{ padding: '24px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
              >
                <h3 className="text-center text-xs font-semibold text-text-secondary uppercase tracking-wider mb-5">
                  Select Board Size
                </h3>
                <div className="grid grid-cols-3 gap-3 mb-5">
                  {BOARD_SIZES.map(({ size, label, desc }) => (
                    <button
                      key={size}
                      onClick={() => handleNewGame(size)}
                      className="flex flex-col items-center py-5 px-3 bg-gradient-to-b from-[#f8f8f8] to-[#f0f0f0] border-2 border-transparent rounded-xl cursor-pointer hover:border-[#1a1a1a] hover:from-white hover:to-white transition-all active:scale-[0.97]"
                    >
                      <span className="text-2xl font-bold text-text-primary">{label}</span>
                      <span className="text-xs text-text-secondary mt-1.5 font-medium">{desc}</span>
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setShowNewGame(false)}
                  className="w-full py-2.5 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
          </section>

          {/* Game List */}
          <GameList />
        </div>
      </div>
    </div>
  );
}
