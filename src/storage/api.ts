import type { Game, SharedGame, ShareGameResponse } from '../engine/types';

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function shareGame(game: Game): Promise<ShareGameResponse> {
  const response = await fetch(`${API_BASE}/games`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      boardSize: game.boardSize,
      moves: game.moves,
      title: game.title,
      description: game.description,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new ApiError(error.message ?? 'Failed to share game', response.status, error.error);
  }

  return response.json();
}

export async function getSharedGame(shareId: string): Promise<SharedGame> {
  const response = await fetch(`${API_BASE}/games/${shareId}`);

  if (!response.ok) {
    const error = await response.json();
    throw new ApiError(error.message ?? 'Game not found', response.status, error.error);
  }

  return response.json();
}

export async function revokeSharing(shareId: string, ownerToken: string): Promise<void> {
  const response = await fetch(`${API_BASE}/games/${shareId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ownerToken }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new ApiError(error.message ?? 'Failed to revoke sharing', response.status, error.error);
  }
}
