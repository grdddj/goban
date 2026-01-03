import { eq } from 'drizzle-orm';
import { getDb, schema } from '../db/index.js';
import { generateShareId, generateOwnerToken, hashToken, BoardSize } from '../utils/shareId.js';
import { logger } from '../lib/logger.js';

export interface Move {
  type: 'place' | 'pass' | 'resign';
  position?: { x: number; y: number };
  color: 'black' | 'white';
  timestamp: string;
}

export interface SharedGameData {
  shareId: string;
  boardSize: BoardSize;
  moves: Move[];
  title?: string;
  description?: string;
  createdAt: string;
}

export interface CreateGameInput {
  boardSize: BoardSize;
  moves: Move[];
  title?: string;
  description?: string;
}

export interface CreateGameResult {
  shareId: string;
  ownerToken: string;
  url: string;
}

export function createSharedGame(input: CreateGameInput): CreateGameResult {
  const db = getDb();
  const shareId = generateShareId();
  const ownerToken = generateOwnerToken();
  const ownerTokenHash = hashToken(ownerToken);
  const createdAt = new Date().toISOString();

  db.insert(schema.sharedGames)
    .values({
      shareId,
      boardSize: input.boardSize,
      movesJson: JSON.stringify(input.moves),
      title: input.title ?? null,
      description: input.description ?? null,
      createdAt,
      ownerTokenHash,
    })
    .run();

  const baseUrl = process.env.BASE_URL ?? 'http://localhost:5173';
  const url = `${baseUrl}/g/${shareId}`;

  logger.info(
    { event: 'Game::Shared', shareId, boardSize: input.boardSize, movesCount: input.moves.length },
    'Game shared'
  );

  return { shareId, ownerToken, url };
}

export function getSharedGame(shareId: string): SharedGameData | null {
  const db = getDb();

  const row = db
    .select()
    .from(schema.sharedGames)
    .where(eq(schema.sharedGames.shareId, shareId))
    .get();

  if (!row) {
    return null;
  }

  const result: SharedGameData = {
    shareId: row.shareId,
    boardSize: row.boardSize as BoardSize,
    moves: JSON.parse(row.movesJson) as Move[],
    createdAt: row.createdAt,
  };

  if (row.title) {
    result.title = row.title;
  }
  if (row.description) {
    result.description = row.description;
  }

  return result;
}

export function revokeSharing(shareId: string, ownerToken: string): boolean {
  const db = getDb();

  const row = db
    .select({ ownerTokenHash: schema.sharedGames.ownerTokenHash })
    .from(schema.sharedGames)
    .where(eq(schema.sharedGames.shareId, shareId))
    .get();

  if (!row) {
    return false;
  }

  const providedHash = hashToken(ownerToken);
  if (row.ownerTokenHash !== providedHash) {
    logger.warn(
      { event: 'Auth::InvalidToken', shareId },
      'Invalid owner token provided for revocation'
    );
    return false;
  }

  const result = db.delete(schema.sharedGames).where(eq(schema.sharedGames.shareId, shareId)).run();

  if (result.changes > 0) {
    logger.info({ event: 'Game::Revoked', shareId }, 'Game sharing revoked');
    return true;
  }

  return false;
}
