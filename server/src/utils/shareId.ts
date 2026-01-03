import { createHash, randomBytes } from 'crypto';

export const SHARE_ID_LENGTH = 8;
export const VALID_BOARD_SIZES = [9, 13, 19] as const;

export type BoardSize = (typeof VALID_BOARD_SIZES)[number];

export function generateShareId(): string {
  return randomBytes(SHARE_ID_LENGTH / 2).toString('hex');
}

export function isValidShareId(shareId: string | undefined): shareId is string {
  if (typeof shareId !== 'string' || shareId.length !== SHARE_ID_LENGTH) {
    return false;
  }
  return /^[0-9a-f]+$/.test(shareId);
}

export function isValidBoardSize(size: unknown): size is BoardSize {
  return typeof size === 'number' && VALID_BOARD_SIZES.includes(size as BoardSize);
}

export function generateOwnerToken(): string {
  return randomBytes(32).toString('hex');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
