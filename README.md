# Goban

A web-based Go game recording and sharing platform. Record your games, replay them move-by-move, and share with anyone.

## Features

### Game Recording
- Create new games on 9x9, 13x13, or 19x19 boards
- Click intersections to place stones with automatic turn switching
- Support for Pass and Resign moves
- Auto-save every 30 seconds to prevent data loss
- Works offline using browser storage (IndexedDB)

### Game Replay
- Load saved games and replay moves step-by-step
- Navigation controls: First, Previous, Next, Last move
- Jump to any specific move number
- Keyboard navigation with arrow keys

### Game Sharing
- Generate unique shareable links for any game
- Anyone with the link can view and replay (no login required)
- Revoke sharing access at any time

## Tech Stack

- **Frontend**: TypeScript, React 18, Tailwind CSS, Vite
- **Backend**: Node.js/Express, SQLite
- **Testing**: Vitest (unit), Playwright (E2E)

## Getting Started

```bash
npm install
npm run dev
```

## Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm test         # Run unit tests
npm run lint     # Run linter
```

## Game Rules Implemented

- Stone capture (groups with no liberties are removed)
- Ko rule (prevents immediate recapture)
- Suicide prevention (unless resulting in a capture)
- Game ends when both players pass or one resigns
