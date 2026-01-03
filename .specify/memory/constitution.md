<!--
Sync Impact Report
==================
Version change: 0.0.0 → 1.0.0 (initial ratification)
Modified principles: N/A (initial version)
Added sections:
  - Core Principles (3): Test-First, Simplicity, Game Logic Integrity
  - Development Workflow
  - Quality Standards
  - Governance
Removed sections: N/A
Templates requiring updates:
  - .specify/templates/plan-template.md: ✅ compatible (Constitution Check section exists)
  - .specify/templates/spec-template.md: ✅ compatible (user stories align with TDD principle)
  - .specify/templates/tasks-template.md: ✅ compatible (test-first workflow documented)
Follow-up TODOs: None
-->

# Goban Constitution

## Core Principles

### I. Test-First Development (NON-NEGOTIABLE)

All feature implementation MUST follow the Test-Driven Development cycle:

1. **Write tests first** - Define expected behavior before implementation
2. **Verify tests fail** - Confirm tests fail for the right reason (red phase)
3. **Implement minimum code** - Write only enough code to pass tests (green phase)
4. **Refactor** - Improve code quality while keeping tests green

**Rationale**: Go game logic involves complex rules (ko, captures, scoring) where bugs
are subtle and hard to detect. TDD ensures correctness and prevents regressions as the
codebase evolves.

### II. Simplicity First (YAGNI)

Every addition to the codebase MUST be justified by a concrete, immediate need:

- Start with the simplest solution that works
- Avoid premature optimization until profiling proves necessity
- No speculative features or "just in case" abstractions
- Prefer deletion over deprecation; remove unused code immediately
- Three similar lines of code are better than a premature abstraction

**Rationale**: Go is a game with elegant, simple rules. The implementation should
reflect this elegance. Complexity accumulates quickly and is expensive to remove.

### III. Game Logic Integrity

The core Go game engine MUST be:

- **Deterministic**: Same inputs always produce same outputs
- **Rules-compliant**: Implement standard Go rules (Japanese or Chinese scoring, ko rule,
  superko as optional extension)
- **Separated from UI**: Game logic MUST be testable without any rendering dependencies
- **Well-documented edge cases**: Ko, snapback, seki, and scoring edge cases MUST have
  explicit tests

**Rationale**: A Go game implementation is only valuable if it correctly enforces the
rules. Mixing UI concerns with game logic makes testing difficult and bugs harder to
isolate.

## Development Workflow

### Code Review Requirements

- All changes MUST pass automated tests before merge
- Game logic changes require review of associated test coverage
- UI changes SHOULD include visual verification

### Testing Standards

- Unit tests for all game logic functions
- Integration tests for complete game scenarios (opening, midgame, endgame, scoring)
- Browser tests for critical user interactions (placing stones, passing, resigning)

### Technology Stack

- **Language**: TypeScript (strict mode enabled)
- **Platform**: Modern web browsers (ES2020+)
- **Testing**: Vitest for unit/integration tests
- **Build**: Standard TypeScript toolchain

### Styling Standards

- **CSS Framework**: Tailwind CSS v4
- **Padding/Margin**: Use inline styles for padding and margin (e.g., `style={{ padding: '8px' }}`)
  rather than Tailwind spacing classes (e.g., `p-2`), as Tailwind v4 spacing utilities may not
  work reliably in all contexts
- **Colors/Layout**: Tailwind utility classes are preferred for colors, flexbox, grid, and
  responsive breakpoints

## Quality Standards

### Performance

- Board state operations MUST complete in < 16ms (60fps compatibility)
- No blocking operations during game play

### Accessibility

- Keyboard navigation SHOULD be supported for stone placement
- Screen reader support SHOULD be considered for game state announcements

## Governance

This constitution supersedes all other development practices for the Goban project.

### Amendment Process

1. Propose amendment with rationale
2. Assess impact on existing code and templates
3. Update constitution with version increment
4. Propagate changes to dependent templates
5. Document migration steps if breaking changes

### Versioning Policy

- **MAJOR**: Principle removal or backward-incompatible redefinition
- **MINOR**: New principle added or existing principle materially expanded
- **PATCH**: Clarifications, wording improvements, non-semantic changes

### Compliance

- All pull requests MUST verify compliance with core principles
- Complexity beyond these principles MUST be justified in the PR description
- Constitution violations block merge

**Version**: 1.0.0 | **Ratified**: 2026-01-02 | **Last Amended**: 2026-01-02
