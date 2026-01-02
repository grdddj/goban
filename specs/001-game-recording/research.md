# Research: Go Game Recording Platform

**Feature**: 001-game-recording
**Date**: 2026-01-02

## Technology Decisions

### 1. Frontend Framework

**Decision**: React 18+ with TypeScript

**Rationale**:
- Constitution specifies TypeScript as the language
- React provides component-based architecture suitable for the board UI
- Large ecosystem for any future needs
- Good TypeScript support out of the box

**Alternatives Considered**:
- **Vue.js**: Good option, but React has broader adoption and more Go-related examples
- **Svelte**: Lighter weight, but smaller ecosystem
- **Vanilla JS**: Would work for simple UI, but React's component model fits the board/controls structure

### 2. Game Engine Architecture

**Decision**: Pure TypeScript module with no dependencies

**Rationale**:
- Constitution Principle III requires game logic separated from UI
- Must be deterministic and testable without rendering
- No external dependencies means no compatibility issues
- Can be unit tested with Vitest directly

**Key Design**:
```typescript
// Core types (no dependencies)
type Stone = 'black' | 'white' | null;
type Position = { x: number; y: number };
type MoveType = 'place' | 'pass' | 'resign';
type Move = { type: MoveType; position?: Position; color: Stone };

// Pure functions for game logic
function isValidMove(board: Stone[][], move: Move, koPoint: Position | null): boolean;
function applyMove(board: Stone[][], move: Move): { board: Stone[][]; captures: Position[] };
function findCaptures(board: Stone[][], position: Position): Position[];
function hasLiberties(board: Stone[][], position: Position): boolean;
```

**Alternatives Considered**:
- **Existing Go libraries (go.js, etc.)**: Would add dependencies; better to implement core rules ourselves for learning and control
- **WASM with Rust**: Overkill for this scale; TypeScript is fast enough for 19x19 boards

### 3. Board Rendering

**Decision**: HTML5 Canvas

**Rationale**:
- Best performance for rendering Go boards (many intersections)
- Straightforward click detection with coordinate math
- Good for both desktop and mobile
- No DOM overhead for 361 intersections on 19x19

**Alternatives Considered**:
- **SVG**: More flexible for animations, but more DOM nodes; SVG would be fine but Canvas is simpler
- **CSS Grid with divs**: Too many DOM elements for large boards
- **WebGL**: Overkill; no 3D or complex graphics needed

### 4. Local Storage Strategy

**Decision**: IndexedDB via simple wrapper, fallback to localStorage

**Rationale**:
- Games can have 500+ moves; localStorage has 5-10MB limit per origin
- IndexedDB handles larger data and is async-friendly
- Simple wrapper keeps API clean

**Data Structure**:
```typescript
interface StoredGame {
  id: string;           // UUID
  title?: string;
  description?: string;
  boardSize: 9 | 13 | 19;
  moves: Move[];
  createdAt: string;    // ISO date
  updatedAt: string;    // ISO date
  isShared: boolean;
  shareId?: string;     // Server-assigned ID when shared
}
```

**Alternatives Considered**:
- **localStorage only**: Works for small games but risks hitting limits
- **File System API**: Browser support is limited

### 5. Backend for Sharing

**Decision**: Minimal Node.js/Express server with SQLite

**Rationale**:
- Only needed for shared games (most games stay local)
- SQLite is simple, no separate database server needed
- Express is minimal and well-understood
- Can upgrade to PostgreSQL later if needed

**API Surface** (minimal):
- `POST /api/games` - Upload game for sharing
- `GET /api/games/:shareId` - Retrieve shared game
- `DELETE /api/games/:shareId` - Revoke sharing (requires owner token)

**Alternatives Considered**:
- **Serverless (Vercel/Netlify functions)**: Good option, but SQLite works well for self-hosting
- **Firebase/Supabase**: Adds dependency; simple REST is sufficient
- **No backend (P2P)**: Complex; URL-based sharing requires a server

### 6. Share Link Format

**Decision**: Short alphanumeric ID (e.g., `/g/abc123`)

**Rationale**:
- Easy to share verbally or in text
- 8-character base62 gives 218 trillion combinations
- No expiration per spec clarification

**Implementation**:
```typescript
// Generate share ID
function generateShareId(): string {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  return Array.from({ length: 8 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
}
```

### 7. Auto-Save Implementation

**Decision**: Debounced save after each move, plus interval backup

**Rationale**:
- Spec requires auto-save every 30 seconds minimum
- Save after each move provides best data safety
- Debounce prevents excessive writes during rapid play

**Implementation**:
- Save to IndexedDB after each move (debounced 500ms)
- Backup interval every 30 seconds as fallback
- On page load, check for unsaved games and prompt user

### 8. Ko Rule Implementation

**Decision**: Simple ko (single-point prohibition)

**Rationale**:
- Simple ko covers 99%+ of games
- Superko (positional or situational) is complex and rarely needed
- Constitution mentions superko as "optional extension"

**Implementation**:
```typescript
// Track the last captured position if it was a single stone
let koPoint: Position | null = null;

function applyMove(board, move): Result {
  const captures = findCaptures(board, move.position);

  // Set ko point if exactly one stone captured
  if (captures.length === 1) {
    koPoint = captures[0];
  } else {
    koPoint = null;
  }

  return { board: newBoard, captures, koPoint };
}

function isValidMove(board, move, koPoint): boolean {
  // Check ko rule
  if (koPoint && move.position.x === koPoint.x && move.position.y === koPoint.y) {
    return false;
  }
  // ... other validation
}
```

## Performance Considerations

### Board Operations Target: < 16ms

**Analysis**:
- 19x19 board = 361 intersections
- Move validation requires flood-fill for liberty counting
- Worst case: checking all groups on board

**Approach**:
- Use efficient data structures (2D array for board)
- Flood-fill with visited set (O(n) where n = board size)
- Cache group memberships if needed (likely not needed for 19x19)

**Benchmark targets**:
- `isValidMove`: < 1ms
- `applyMove` with captures: < 5ms
- `findCaptures` (full board scan): < 10ms

### Rendering Target: 60fps

**Approach**:
- Canvas renders only changed areas when possible
- Full redraw on navigation (acceptable since not real-time)
- Use `requestAnimationFrame` for smooth animations

## Open Questions (Resolved)

| Question | Resolution |
|----------|------------|
| Authentication approach | Anonymous-first per spec clarification |
| Share link expiration | No expiration per spec clarification |
| Anonymous sharing | Auto-upload on share per spec clarification |
| Game management features | Removed per spec clarification (no US4) |

## Dependencies Summary

### Frontend
- React 18+
- React Router (for navigation)
- No CSS framework (keep simple)

### Backend
- Node.js 20+
- Express
- SQLite (better-sqlite3)

### Development
- TypeScript 5+
- Vite (build tool)
- Vitest (unit/integration testing)
- Playwright (e2e testing - required per constitution)

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Ko rule edge cases | Medium | Low | Comprehensive test suite from known positions |
| Large game performance | Low | Medium | Test with 500+ move games early |
| IndexedDB quota | Low | Low | Games are small (~50KB max); monitor usage |
| Browser compatibility | Low | Low | Target modern browsers only per spec |
