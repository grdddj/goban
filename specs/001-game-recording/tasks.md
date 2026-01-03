# Tasks: Go Game Recording Platform

**Input**: Design documents from `/specs/001-game-recording/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: Tests are REQUIRED per constitution (Test-First Development principle).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Frontend**: `src/` at repository root
- **Backend**: `server/src/` at repository root
- **Tests**: `tests/` at repository root

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Initialize project structure, dependencies, and build configuration

- [x] T001 Create project directory structure per plan.md in repository root
- [x] T002 Initialize frontend with Vite + React + TypeScript in package.json
- [x] T003 [P] Configure TypeScript strict mode in tsconfig.json
- [x] T004 [P] Configure Vitest for testing in vite.config.ts
- [x] T005 [P] Initialize backend Node.js project in server/package.json
- [x] T006 [P] Configure SQLite database setup in server/src/db.ts
- [x] T007 [P] Configure Playwright for e2e testing in playwright.config.ts

**Checkpoint**: Project compiles, `npm run dev` starts frontend, `npm run dev` in server/ starts backend

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T008 Create shared types (Stone, Position, BoardSize, Move, Game) in src/engine/types.ts
- [x] T009 [P] Create IndexedDB wrapper for local storage in src/storage/local.ts
- [x] T010 [P] Create API client stub for sharing in src/storage/api.ts
- [x] T011 Create React app shell with routing in src/App.tsx
- [x] T012 [P] Create Home page component stub in src/pages/Home.tsx

**Checkpoint**: Foundation ready - types defined, storage stubs exist, app loads with routing

---

## Phase 3: User Story 1 - Record a New Game (Priority: P1) 🎯 MVP

**Goal**: Users can create a new Go game, place stones following Go rules, and save the game locally

**Independent Test**: Create a game, place several stones (including a capture), save, refresh page, verify game persists

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation (Constitution Principle I)**

- [x] T013 [P] [US1] Unit tests for board creation (9x9, 13x13, 19x19) in tests/engine/board.test.ts
- [x] T014 [P] [US1] Unit tests for stone placement in tests/engine/board.test.ts
- [x] T015 [P] [US1] Unit tests for liberty counting in tests/engine/rules.test.ts
- [x] T016 [P] [US1] Unit tests for capture detection in tests/engine/rules.test.ts
- [x] T017 [P] [US1] Unit tests for ko rule violation in tests/engine/rules.test.ts
- [x] T018 [P] [US1] Unit tests for suicide move prevention in tests/engine/rules.test.ts
- [x] T019 [P] [US1] Unit tests for pass and resign moves in tests/engine/game.test.ts
- [ ] T020 [P] [US1] Integration test for complete game recording in tests/integration/record-game.test.ts
- [ ] T021 [P] [US1] E2E test: create new game with board size selection in tests/e2e/record-game.spec.ts
- [ ] T022 [P] [US1] E2E test: place stones and verify alternating colors in tests/e2e/record-game.spec.ts
- [ ] T023 [P] [US1] E2E test: capture stones and verify removal in tests/e2e/record-game.spec.ts
- [ ] T024 [P] [US1] E2E test: illegal move rejection (ko, suicide) shows error in tests/e2e/record-game.spec.ts
- [ ] T025 [P] [US1] E2E test: save game and verify in game list in tests/e2e/record-game.spec.ts
- [ ] T026 [P] [US1] E2E test: pass and resign actions in tests/e2e/record-game.spec.ts

### Implementation for User Story 1

- [x] T027 [US1] Implement Board class with stone placement in src/engine/board.ts
- [x] T028 [US1] Implement liberty counting algorithm in src/engine/rules.ts
- [x] T029 [US1] Implement capture detection in src/engine/rules.ts
- [x] T030 [US1] Implement ko rule validation in src/engine/rules.ts
- [x] T031 [US1] Implement suicide move prevention in src/engine/rules.ts
- [x] T032 [US1] Implement move validation (combines all rules) in src/engine/rules.ts
- [x] T033 [US1] Implement Game class with move history in src/engine/game.ts
- [x] T034 [US1] Implement pass and resign actions in src/engine/game.ts
- [x] T035 [P] [US1] Create Board component with Canvas rendering in src/components/Board/Board.tsx
- [x] T036 [P] [US1] Create stone placement click handler in src/components/Board/Board.tsx
- [x] T037 [US1] Create useGame hook for game state management in src/hooks/useGame.ts
- [x] T038 [US1] Implement game persistence to IndexedDB in src/storage/local.ts
- [x] T039 [US1] Implement auto-save (30-second interval) in src/hooks/useAutoSave.ts
- [x] T040 [US1] Create Record page with board and game controls in src/pages/Record.tsx
- [x] T041 [US1] Create GameControls component (pass, resign, save) in src/components/Controls/GameControls.tsx
- [x] T042 [US1] Add "New Game" flow with board size selection in src/pages/Home.tsx
- [x] T043 [US1] Create GameList component showing saved games in src/components/GameList/GameList.tsx

**Checkpoint**: User Story 1 complete - can create game, place stones, see captures, save and reload

---

## Phase 4: User Story 2 - Replay a Saved Game (Priority: P2)

**Goal**: Users can select a saved game and navigate through moves (next, previous, first, last, jump to move)

**Independent Test**: Open a saved game with 20+ moves, verify navigation controls update board state correctly

### Tests for User Story 2 ⚠️

- [x] T044 [P] [US2] Unit tests for computeBoardState at specific move in tests/engine/replay.test.ts
- [x] T045 [P] [US2] Unit tests for navigation (next, prev, first, last) in tests/engine/replay.test.ts
- [ ] T046 [P] [US2] Integration test for replay navigation in tests/integration/replay-game.test.ts
- [ ] T047 [P] [US2] E2E test: open saved game in replay mode in tests/e2e/replay-game.spec.ts
- [ ] T048 [P] [US2] E2E test: next/previous navigation updates board in tests/e2e/replay-game.spec.ts
- [ ] T049 [P] [US2] E2E test: first/last move navigation in tests/e2e/replay-game.spec.ts
- [ ] T050 [P] [US2] E2E test: move slider jump-to-move in tests/e2e/replay-game.spec.ts
- [ ] T051 [P] [US2] E2E test: keyboard shortcuts for navigation in tests/e2e/replay-game.spec.ts

### Implementation for User Story 2

- [x] T052 [US2] Implement computeBoardState function (board at any move N) in src/engine/game.ts
- [x] T053 [US2] Create useReplay hook with navigation state in src/hooks/useReplay.ts
- [x] T054 [US2] Create ReplayControls component (next, prev, first, last buttons) in src/components/Controls/ReplayControls.tsx
- [x] T055 [US2] Create MoveSlider component for jump-to-move in src/components/Controls/ReplayControls.tsx (combined)
- [x] T056 [US2] Create Replay page integrating board and controls in src/pages/Replay.tsx
- [x] T057 [US2] Add "View/Replay" action to GameList items in src/components/GameList/GameList.tsx

**Checkpoint**: User Story 2 complete - can open saved game, navigate through all moves

---

## Phase 5: User Story 3 - Share Games with Others (Priority: P3)

**Goal**: Users can generate share links, and anyone with a link can view/replay the game

**Independent Test**: Share a game, open link in incognito window, verify game loads and replay works

### Tests for User Story 3 ⚠️

- [ ] T058 [P] [US3] Unit tests for share ID generation in tests/server/share.test.ts
- [ ] T059 [P] [US3] API contract tests for POST /api/games in tests/server/api.test.ts
- [ ] T060 [P] [US3] API contract tests for GET /api/games/:shareId in tests/server/api.test.ts
- [ ] T061 [P] [US3] API contract tests for DELETE /api/games/:shareId in tests/server/api.test.ts
- [ ] T062 [P] [US3] Integration test for share flow (upload, retrieve, revoke) in tests/integration/share-game.test.ts
- [ ] T063 [P] [US3] E2E test: click share button and copy link to clipboard in tests/e2e/share-game.spec.ts
- [ ] T064 [P] [US3] E2E test: open shared link in new browser context (anonymous) in tests/e2e/share-game.spec.ts
- [ ] T065 [P] [US3] E2E test: replay controls work on shared game in tests/e2e/share-game.spec.ts
- [ ] T066 [P] [US3] E2E test: revoke sharing makes link invalid in tests/e2e/share-game.spec.ts
- [ ] T067 [P] [US3] E2E test: invalid share link shows "Game not found" in tests/e2e/share-game.spec.ts

### Implementation for User Story 3

- [x] T068 [US3] Implement share ID generation in server/src/utils/shareId.ts
- [x] T069 [US3] Create SharedGame database model in server/src/models/sharedGame.ts
- [x] T070 [US3] Implement POST /api/games endpoint in server/src/routes/games.ts
- [x] T071 [US3] Implement GET /api/games/:shareId endpoint in server/src/routes/games.ts
- [x] T072 [US3] Implement DELETE /api/games/:shareId endpoint in server/src/routes/games.ts
- [x] T073 [US3] Implement shareGame function in API client in src/storage/api.ts
- [x] T074 [US3] Implement getSharedGame function in API client in src/storage/api.ts
- [x] T075 [US3] Implement revokeSharing function in API client in src/storage/api.ts
- [x] T076 [US3] Create ShareButton component with copy-to-clipboard in src/components/Controls/ShareButton.tsx
- [x] T077 [US3] Add share UI to GameList items in src/components/GameList/GameList.tsx
- [x] T078 [US3] Create Shared page for viewing shared games in src/pages/Shared.tsx
- [x] T079 [US3] Add /g/:shareId route for shared games in src/App.tsx
- [x] T080 [US3] Update LocalGame with share status after upload in src/storage/local.ts

**Checkpoint**: User Story 3 complete - can share games, open shared links, revoke sharing

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final improvements and validation

- [x] T081 [P] Add error messages for illegal moves (ko, suicide) in src/hooks/useGame.ts
- [x] T082 [P] Add loading states for async operations in src/components/common/Loading.tsx
- [x] T083 [P] Add "Game not found" error page for invalid share links in src/pages/NotFound.tsx
- [x] T084 [P] Add keyboard shortcuts for replay navigation in src/pages/Replay.tsx (in component)
- [x] T085 Run full unit and integration test suite and fix any failures
- [ ] T086 Run full e2e test suite (Playwright) and fix any failures
- [ ] T087 Run quickstart.md validation (manual walkthrough)
- [ ] T088 Performance test: verify board operations < 16ms with 500-move game

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - US1 can start after Foundational
  - US2 can start after Foundational (uses US1 saved games for testing)
  - US3 can start after Foundational (requires backend, can use test data)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational - Requires saved games from US1 for meaningful testing
- **User Story 3 (P3)**: Can start after Foundational - Backend development is independent; frontend integration needs US1+US2

### Within Each User Story

- Tests MUST be written and FAIL before implementation (Constitution Principle I)
- Engine implementation before UI components
- Hooks before pages
- Core features before enhancements

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational completes, US1/US2/US3 engine tests can run in parallel
- Tests for each story marked [P] can run in parallel
- Within US3: backend and frontend can develop in parallel with mocked API

---

## Parallel Example: User Story 1 Tests

```bash
# Launch all US1 unit tests together:
Task: "Unit tests for board creation (9x9, 13x13, 19x19) in tests/engine/board.test.ts"
Task: "Unit tests for stone placement in tests/engine/board.test.ts"
Task: "Unit tests for liberty counting in tests/engine/rules.test.ts"
Task: "Unit tests for capture detection in tests/engine/rules.test.ts"
Task: "Unit tests for ko rule violation in tests/engine/rules.test.ts"
Task: "Unit tests for suicide move prevention in tests/engine/rules.test.ts"

# Launch all US1 e2e tests together (after implementation):
Task: "E2E test: create new game with board size selection in tests/e2e/record-game.spec.ts"
Task: "E2E test: place stones and verify alternating colors in tests/e2e/record-game.spec.ts"
Task: "E2E test: capture stones and verify removal in tests/e2e/record-game.spec.ts"
Task: "E2E test: illegal move rejection (ko, suicide) shows error in tests/e2e/record-game.spec.ts"
Task: "E2E test: save game and verify in game list in tests/e2e/record-game.spec.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (tests first!)
4. **STOP and VALIDATE**: Test US1 independently - create game, place stones, save, refresh
5. Deploy/demo if ready - this is a usable product!

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → **MVP Ready!**
3. Add User Story 2 → Test independently → Replay feature added
4. Add User Story 3 → Test independently → Sharing feature added
5. Each story adds value without breaking previous stories

### Task Counts by Story

| Phase | Task Count | Parallel Tasks |
|-------|------------|----------------|
| Setup | 7 | 5 |
| Foundational | 5 | 3 |
| US1 (Record) | 31 | 16 |
| US2 (Replay) | 14 | 8 |
| US3 (Share) | 23 | 10 |
| Polish | 8 | 4 |
| **Total** | **88** | **46** |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Tests MUST fail before implementation (red-green-refactor per constitution)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Constitution requires: Test-First, Simplicity, Game Logic Integrity
