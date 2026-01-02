# Feature Specification: Go Game Recording Platform

**Feature Branch**: `001-game-recording`
**Created**: 2026-01-02
**Status**: Draft
**Input**: User description: "Build a fullstack web application that will be serving go players to save their games. Through the website they will be able to create a new go game, record all the moves and replay through the game. They will be also able to share it with other players."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Record a New Game (Priority: P1)

As a Go player, I want to create a new game and record moves as I play, so that I can save my games for later review.

The player opens the application, creates a new game by selecting the board size, and then records moves by clicking on the board intersections. Each move is saved automatically. The player can save the game with an optional title and description when finished.

**Why this priority**: This is the core functionality - without the ability to record games, no other features are meaningful. This delivers immediate value to any Go player wanting to preserve their games.

**Independent Test**: Can be fully tested by creating a game, placing several stones, and verifying the game is saved and persists after page refresh.

**Acceptance Scenarios**:

1. **Given** I am on the home page, **When** I click "New Game" and select a board size (9x9, 13x13, or 19x19), **Then** I see an empty Go board of that size ready for recording.

2. **Given** I have an open game, **When** I click on an empty intersection, **Then** a stone of the current player's color is placed and the turn switches to the other player.

3. **Given** I have an open game with moves recorded, **When** I click "Save Game", **Then** the game is persisted and I can access it later from my games list.

4. **Given** I have an open game, **When** I attempt to place a stone on an occupied intersection, **Then** the move is rejected and no stone is placed.

5. **Given** I have an open game, **When** a capture occurs (opponent stones have no liberties), **Then** the captured stones are removed from the board.

---

### User Story 2 - Replay a Saved Game (Priority: P2)

As a Go player, I want to replay through my saved games move by move, so that I can study my past games and analyze my play.

The player selects a saved game from their collection and enters replay mode. They can navigate forward and backward through the game's moves, seeing the board state at each point. They can also jump to any specific move.

**Why this priority**: Replaying games is essential for learning and improvement. Without replay, saved games have limited utility beyond archival.

**Independent Test**: Can be tested by opening a saved game and verifying navigation controls (next, previous, first, last move) correctly update the board state.

**Acceptance Scenarios**:

1. **Given** I have a saved game with 50 moves, **When** I open it in replay mode, **Then** I see the board at the initial empty state with navigation controls visible.

2. **Given** I am in replay mode at move 10, **When** I click "Next", **Then** the board advances to show move 11.

3. **Given** I am in replay mode at move 10, **When** I click "Previous", **Then** the board shows the state at move 9.

4. **Given** I am in replay mode, **When** I use the move slider or enter a move number, **Then** the board jumps directly to that move's state.

5. **Given** I am at the first move, **When** I click "Previous", **Then** nothing happens (button is disabled or no action).

---

### User Story 3 - Share Games with Others (Priority: P3)

As a Go player, I want to share my recorded games with other players, so that I can get feedback, discuss strategies, or simply share interesting games.

The player generates a shareable link for any of their saved games. For locally-stored games, clicking "Share" automatically uploads the game to the server. Anyone with the link can view and replay the game without needing an account.

**Why this priority**: Sharing enables community engagement and collaborative learning. It depends on having games recorded (US1) and being able to view them (US2).

**Independent Test**: Can be tested by generating a share link, opening it in an incognito window, and verifying the game is viewable and replayable.

**Acceptance Scenarios**:

1. **Given** I have a saved game, **When** I click "Share", **Then** I receive a unique link that can be copied to clipboard.

2. **Given** I have a share link, **When** I open it (even without an account), **Then** I can view and replay the shared game.

3. **Given** I am viewing a shared game, **When** I use replay controls, **Then** I can navigate through all moves just like the owner can.

4. **Given** I own a game, **When** I revoke sharing, **Then** the share link no longer works for others.

---

### Edge Cases

- What happens when a user tries to make an illegal move (e.g., suicide move without capture, ko violation)?
  - The move is rejected with a clear message explaining why.

- What happens when the browser closes mid-game without saving?
  - Games are auto-saved periodically; unsaved moves since last auto-save are lost with a warning on next visit.

- How does the system handle very long games (500+ moves)?
  - The system must support games of any length; replay performance should remain responsive.

- What happens when a user tries to share a deleted game?
  - Share links to deleted games show a "Game not found" message.

- How are games handled if a user account is deleted?
  - Games are deleted with the account; shared links become invalid.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to create new Go games with selectable board sizes (9x9, 13x13, 19x19).

- **FR-002**: System MUST correctly place stones on valid intersections and alternate between Black and White players.

- **FR-003**: System MUST enforce basic Go rules: capture stones with no liberties, prevent suicide moves (unless they result in a capture).

- **FR-004**: System MUST persist game state including all moves in order, metadata (title, description, date), and board size.

- **FR-005**: System MUST provide game replay with navigation (next, previous, first, last move, jump to specific move).

- **FR-006**: System MUST allow users to generate shareable links for their games. For local-only games, clicking "Share" automatically uploads the game to the server to create the link.

- **FR-007**: System MUST allow anyone with a share link to view and replay the game without authentication.

- **FR-008**: System MUST allow game owners to revoke sharing at any time.

- **FR-009**: System MUST provide a simple game list view showing saved games.

- **FR-010**: System MUST handle ko rule violations by rejecting illegal moves with explanation.

- **FR-011**: System MUST auto-save games periodically during recording to prevent data loss.

- **FR-012**: Users MUST be able to pass their turn (standard Go rule).

- **FR-013**: Users MUST be able to resign from a game.

### Key Entities

- **User**: A person using the application. Has a collection of games. Anonymous by default; games stored locally in browser. Optional account registration enables cloud sync and cross-device access.

- **Game**: A recorded Go game. Belongs to one User. Contains board size, title (optional), description (optional), creation date, and an ordered list of Moves. Stored locally by default; uploaded to server when shared. Can be shared or private.

- **Move**: A single action in a game. Either a stone placement (with coordinates and color) or a special action (pass, resign). Ordered within its Game.

- **ShareLink**: A unique identifier allowing public access to a specific Game. Does not expire; remains valid until owner revokes or deletes the game.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create a new game and record 10 moves in under 30 seconds.

- **SC-002**: Users can replay through a 100-move game using navigation controls in under 60 seconds.

- **SC-003**: Share links work correctly 100% of the time when accessed within 24 hours of creation (unless revoked).

- **SC-004**: 95% of users successfully record and save their first game without encountering errors.

- **SC-005**: Auto-save triggers at least every 30 seconds during active game recording.

- **SC-006**: System supports at least 100 concurrent users without degradation.

- **SC-007**: Page load time for the main game board is under 3 seconds on standard broadband connection.

## Clarifications

### Session 2026-01-02

- Q: Is authentication required to use core features? → A: Anonymous-first - users can record/save games without accounts
- Q: Should share links expire? → A: No expiration - links work until owner revokes or deletes game
- Q: How can anonymous users share games? → A: Auto-upload on share - game uploaded to server when user clicks "Share"
- Q: Include game collection management (search, edit, delete)? → A: No - removed User Story 4; keep only basic game list

## Assumptions

- Users will access the application via modern web browsers (Chrome, Firefox, Safari, Edge - latest 2 versions).
- Anonymous usage is supported via browser local storage; optional accounts use standard email/password for cloud sync.
- Games do not need real-time multiplayer capabilities (this is for recording/reviewing, not live play).
- SGF (Smart Game Format) import/export is out of scope for initial release.
- Scoring and territory counting are out of scope for initial release (can be added later).
- Mobile responsive design is desired but not the primary target platform.
