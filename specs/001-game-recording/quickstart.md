# Quickstart: Go Game Recording Platform

**Feature**: 001-game-recording
**Date**: 2026-01-02

## Prerequisites

- Node.js 20+
- npm or yarn

## Setup

### 1. Clone and Install

```bash
# Clone the repository
git clone <repo-url>
cd goban

# Install dependencies
npm install

# Install server dependencies
cd server && npm install && cd ..
```

### 2. Development

```bash
# Start frontend dev server
npm run dev

# In another terminal, start backend
cd server && npm run dev
```

Frontend runs on `http://localhost:5173`
Backend runs on `http://localhost:3000`

### 3. Run Tests

```bash
# Run unit and integration tests
npm test

# Run engine tests only
npm test -- tests/engine

# Run with coverage
npm run test:coverage

# Run e2e tests (Playwright - requires running app)
npm run test:e2e

# Run e2e tests with UI (for debugging)
npm run test:e2e:ui

# Run specific e2e test file
npx playwright test tests/e2e/record-game.spec.ts
```

## Project Structure

```
goban/
├── src/
│   ├── engine/          # Game logic (pure TypeScript)
│   ├── components/      # React components
│   ├── hooks/           # Custom React hooks
│   ├── storage/         # LocalStorage & API
│   └── pages/           # Page components
├── server/              # Backend for sharing
├── tests/
│   ├── engine/          # Unit tests for game engine
│   ├── integration/     # Integration tests
│   └── e2e/             # Playwright e2e tests
└── specs/               # Feature specifications
```

## Key Files

| File | Purpose |
|------|---------|
| `src/engine/board.ts` | Board state management |
| `src/engine/rules.ts` | Go rules (captures, ko) |
| `src/engine/game.ts` | Game state and moves |
| `src/components/Board/` | Go board rendering |
| `src/storage/local.ts` | IndexedDB operations |
| `server/src/routes/games.ts` | Share API endpoints |

## Development Workflow

### Adding a New Feature

1. Write tests first (per constitution)
2. Run tests to verify they fail
3. Implement feature
4. Run tests to verify they pass
5. Refactor if needed

### Testing Game Logic

```bash
# Run engine tests in watch mode
npm test -- --watch tests/engine
```

### Testing UI

```bash
# Run component tests
npm test -- tests/components

# Run e2e tests
npm run test:e2e
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/games` | Share a game |
| GET | `/api/games/:shareId` | Get shared game |
| DELETE | `/api/games/:shareId` | Revoke sharing |

See `specs/001-game-recording/contracts/api.yaml` for full API specification.

## Common Tasks

### Create a New Game

```typescript
import { createGame } from './engine/game';

const game = createGame(19); // 19x19 board
```

### Place a Stone

```typescript
import { placeStone, isValidMove } from './engine/rules';

if (isValidMove(game.board, { x: 3, y: 3 }, game.koPoint)) {
  const result = placeStone(game.board, { x: 3, y: 3 }, 'black');
  // result.board - new board state
  // result.captures - captured stones
  // result.koPoint - new ko point (if any)
}
```

### Save Game Locally

```typescript
import { saveGame, loadGames } from './storage/local';

await saveGame(game);
const games = await loadGames();
```

### Share a Game

```typescript
import { shareGame } from './storage/api';

const { shareId, ownerToken, url } = await shareGame(game);
// Store ownerToken locally to allow revoking later
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `/api` | Backend API base URL |
| `PORT` | `3000` | Backend server port |
| `DATABASE_PATH` | `./data/goban.db` | SQLite database path |

## Troubleshooting

### Tests Failing

1. Ensure Node.js 20+ is installed
2. Run `npm install` to update dependencies
3. Check test output for specific errors

### Backend Connection Issues

1. Ensure backend is running (`cd server && npm run dev`)
2. Check `VITE_API_URL` environment variable
3. Check browser console for CORS errors

### IndexedDB Issues

1. Clear browser data for localhost
2. Check browser console for quota errors
3. Try incognito mode to test fresh state
