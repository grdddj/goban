# Data Model: Go Game Recording Platform

**Feature**: 001-game-recording
**Date**: 2026-01-02

## Entities

### Stone

Represents the state of a single intersection on the board.

```typescript
type Stone = 'black' | 'white' | null;
```

### Position

Coordinates on the Go board.

```typescript
interface Position {
  x: number;  // 0 to boardSize-1, left to right
  y: number;  // 0 to boardSize-1, top to bottom
}
```

### BoardSize

Supported board dimensions.

```typescript
type BoardSize = 9 | 13 | 19;
```

### Move

A single action in a game.

```typescript
interface Move {
  type: 'place' | 'pass' | 'resign';
  position?: Position;  // Required for 'place', undefined for 'pass'/'resign'
  color: 'black' | 'white';
  timestamp: string;    // ISO 8601 datetime
}
```

**Validation Rules**:
- `type: 'place'` requires `position` to be defined
- `type: 'pass'` or `type: 'resign'` must have `position` undefined
- `color` must alternate (black plays first, then white, etc.) except after pass

### Game

A complete recorded Go game.

```typescript
interface Game {
  id: string;              // UUID v4 for local games
  title?: string;          // Optional, max 100 characters
  description?: string;    // Optional, max 500 characters
  boardSize: BoardSize;
  moves: Move[];           // Ordered list of moves
  createdAt: string;       // ISO 8601 datetime
  updatedAt: string;       // ISO 8601 datetime
  status: GameStatus;
}

type GameStatus = 'recording' | 'completed';
```

**Validation Rules**:
- `id` must be unique within the storage context
- `boardSize` must be one of: 9, 13, 19
- `moves` can be empty (new game)
- `createdAt` set on creation, never changes
- `updatedAt` set on any modification

**State Transitions**:
```
[New] --> recording --> completed
                  \--> (deleted)
```

### LocalGame (extends Game)

Game stored in browser's IndexedDB.

```typescript
interface LocalGame extends Game {
  isShared: boolean;       // Whether game has been uploaded
  shareId?: string;        // Server-assigned share ID (if shared)
  ownerToken?: string;     // Token to revoke sharing (if shared)
}
```

### SharedGame

Game stored on server for sharing.

```typescript
interface SharedGame {
  shareId: string;         // Primary key, 8-char alphanumeric
  boardSize: BoardSize;
  moves: Move[];
  title?: string;
  description?: string;
  createdAt: string;       // When shared (not original creation)
  ownerTokenHash: string;  // Hashed token for revocation
}
```

**Note**: Server does not store full game history or user info. It's a minimal record for sharing.

### ShareLink

Represents a shareable URL.

```typescript
interface ShareLink {
  shareId: string;         // 8-character alphanumeric
  url: string;             // Full URL: https://example.com/g/{shareId}
}
```

## Relationships

```
LocalGame (browser)
    |
    | 1:0..1 (optional sharing)
    v
SharedGame (server)
    |
    | 1:1
    v
ShareLink (derived)
```

## Storage Schema

### IndexedDB (Local)

**Database**: `goban`
**Version**: 1

**Object Store**: `games`
- Key Path: `id`
- Indexes:
  - `createdAt` (for sorting)
  - `isShared` (for filtering)

### SQLite (Server)

```sql
CREATE TABLE shared_games (
  share_id TEXT PRIMARY KEY,
  board_size INTEGER NOT NULL CHECK (board_size IN (9, 13, 19)),
  moves_json TEXT NOT NULL,
  title TEXT,
  description TEXT,
  created_at TEXT NOT NULL,
  owner_token_hash TEXT NOT NULL
);

CREATE INDEX idx_created_at ON shared_games(created_at);
```

## Derived State

### BoardState

Current state of the board at any point in the game. Computed from moves.

```typescript
interface BoardState {
  stones: Stone[][];       // 2D array [y][x]
  currentPlayer: 'black' | 'white';
  moveNumber: number;      // 0 = initial, 1 = after first move
  koPoint: Position | null;
  captures: {
    black: number;         // Stones captured by black
    white: number;         // Stones captured by white
  };
  isComplete: boolean;     // True if game ended (two passes or resign)
}
```

**Computation**:
```typescript
function computeBoardState(boardSize: BoardSize, moves: Move[], upToMove?: number): BoardState {
  // Start with empty board
  // Apply moves sequentially
  // Track captures and ko point
  // Return state at specified move (or latest)
}
```

## Data Validation

### Move Validation

Before accepting a move:

1. **Position bounds**: `0 <= x < boardSize` and `0 <= y < boardSize`
2. **Empty intersection**: `stones[y][x] === null`
3. **Not ko point**: `position !== koPoint`
4. **Not suicide**: Move must either capture opponent stones OR result in a group with liberties
5. **Correct color**: Must match `currentPlayer`

### Game Validation

Before saving a game:

1. **Valid ID**: Non-empty string
2. **Valid board size**: 9, 13, or 19
3. **Valid moves**: Each move passes move validation when applied sequentially
4. **Timestamps**: Valid ISO 8601 format

## Example Data

### New Game

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "boardSize": 19,
  "moves": [],
  "createdAt": "2026-01-02T10:00:00Z",
  "updatedAt": "2026-01-02T10:00:00Z",
  "status": "recording",
  "isShared": false
}
```

### Game with Moves

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "My First Game",
  "boardSize": 19,
  "moves": [
    { "type": "place", "position": { "x": 3, "y": 3 }, "color": "black", "timestamp": "2026-01-02T10:00:01Z" },
    { "type": "place", "position": { "x": 15, "y": 3 }, "color": "white", "timestamp": "2026-01-02T10:00:05Z" },
    { "type": "place", "position": { "x": 3, "y": 15 }, "color": "black", "timestamp": "2026-01-02T10:00:10Z" }
  ],
  "createdAt": "2026-01-02T10:00:00Z",
  "updatedAt": "2026-01-02T10:00:10Z",
  "status": "recording",
  "isShared": false
}
```

### Shared Game (Server)

```json
{
  "shareId": "abc12XYZ",
  "boardSize": 19,
  "moves": [...],
  "title": "My First Game",
  "createdAt": "2026-01-02T10:05:00Z",
  "ownerTokenHash": "sha256:..."
}
```
