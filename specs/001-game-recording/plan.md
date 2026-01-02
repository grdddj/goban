# Implementation Plan: Go Game Recording Platform

**Branch**: `001-game-recording` | **Date**: 2026-01-02 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-game-recording/spec.md`

## Summary

Build a web application for Go players to record, replay, and share their games. The system supports anonymous-first usage with local storage, automatic server upload when sharing, and permanent share links. Core features include board rendering, move recording with Go rule enforcement (captures, ko), game replay with navigation controls, and shareable links.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode enabled per constitution)
**Primary Dependencies**: React 18+ for UI, no heavy frameworks for game logic (keep it pure)
**Storage**: Browser localStorage for local games, server-side storage (SQLite/PostgreSQL) for shared games
**Testing**: Vitest for unit/integration tests, Playwright for e2e tests (per constitution)
**Target Platform**: Modern web browsers (ES2020+, Chrome/Firefox/Safari/Edge latest 2 versions)
**Project Type**: Web application (frontend + backend)
**Performance Goals**: Board operations < 16ms (60fps per constitution), page load < 3 seconds
**Constraints**: Offline-capable for local games, no authentication required for core features
**Scale/Scope**: 100 concurrent users, games up to 500+ moves

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Evidence |
|-----------|--------|----------|
| **I. Test-First Development** | ✅ PASS | Tasks will include tests before implementation; game logic tested independently |
| **II. Simplicity First (YAGNI)** | ✅ PASS | 3 user stories only, no account management, no SGF import/export, no scoring |
| **III. Game Logic Integrity** | ✅ PASS | Game engine separated from UI, deterministic, rules-compliant (ko, captures) |

**Performance Standards**:
- Board operations < 16ms: Plan includes pure TypeScript game engine with no DOM dependencies
- No blocking operations: All game logic synchronous and fast

**Testing Standards**:
- Unit tests for game logic (captures, ko, move validation)
- Integration tests for game scenarios
- E2E tests via Playwright for critical user interactions (placing stones, replay navigation, sharing)

## Project Structure

### Documentation (this feature)

```text
specs/001-game-recording/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── engine/              # Pure game logic (no UI dependencies)
│   ├── board.ts         # Board state, stone placement
│   ├── rules.ts         # Capture detection, ko rule, move validation
│   ├── game.ts          # Game state, move history, pass/resign
│   └── types.ts         # Shared types (Stone, Move, Position, etc.)
├── components/          # React UI components
│   ├── Board/           # Go board rendering
│   ├── Controls/        # Replay controls, game actions
│   └── GameList/        # Saved games list
├── hooks/               # React hooks for game state
├── storage/             # LocalStorage and API client
│   ├── local.ts         # LocalStorage operations
│   └── api.ts           # Server API client for sharing
├── pages/               # Page components
│   ├── Home.tsx         # New game, game list
│   ├── Record.tsx       # Game recording
│   ├── Replay.tsx       # Game replay
│   └── Shared.tsx       # Shared game view
└── App.tsx              # Main app with routing

server/                  # Backend for shared games
├── src/
│   ├── routes/          # API endpoints
│   ├── models/          # Database models
│   └── index.ts         # Server entry
└── tests/

tests/
├── engine/              # Game engine unit tests
├── integration/         # Full game scenario tests
└── e2e/                 # Browser tests
```

**Structure Decision**: Web application structure with clear separation between:
1. `src/engine/` - Pure game logic, no dependencies, fully testable (Constitution III)
2. `src/components/` - React UI components
3. `server/` - Minimal backend for shared games only

## Complexity Tracking

> No violations - design follows constitution principles.

| Aspect | Decision | Rationale |
|--------|----------|-----------|
| No state management library | Use React useState/useReducer | YAGNI - simple state needs |
| No ORM | Direct database queries | YAGNI - simple data model |
| No authentication library | Anonymous-first, defer auth | Per spec clarification |
