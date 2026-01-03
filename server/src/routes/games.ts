import { Router, Request, Response } from 'express';
import {
  createSharedGame,
  getSharedGame,
  revokeSharing,
  CreateGameInput,
} from '../models/sharedGame.js';
import { logger } from '../lib/logger.js';
import { isValidShareId, isValidBoardSize } from '../utils/shareId.js';

export const gamesRouter = Router();

interface ShareGameBody extends CreateGameInput {}

interface RevokeBody {
  ownerToken: string;
}

gamesRouter.post('/', (req: Request<object, object, ShareGameBody>, res: Response) => {
  const { boardSize, moves, title, description } = req.body;

  if (!isValidBoardSize(boardSize)) {
    res.status(400).json({
      error: 'INVALID_BOARD_SIZE',
      message: 'Board size must be 9, 13, or 19',
    });
    return;
  }

  if (!Array.isArray(moves)) {
    res.status(400).json({
      error: 'INVALID_MOVES',
      message: 'Moves must be an array',
    });
    return;
  }

  try {
    const input: CreateGameInput = { boardSize, moves };
    if (title !== undefined) {
      input.title = title;
    }
    if (description !== undefined) {
      input.description = description;
    }
    const result = createSharedGame(input);
    res.status(201).json(result);
  } catch (error) {
    logger.error(
      { event: 'Game::CreateError', error, boardSize, movesCount: moves?.length },
      'Failed to create shared game'
    );
    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to share game',
    });
  }
});

gamesRouter.get('/:shareId', (req: Request<{ shareId: string }>, res: Response) => {
  const { shareId } = req.params;

  if (!isValidShareId(shareId)) {
    res.status(400).json({
      error: 'INVALID_SHARE_ID',
      message: 'Invalid share ID format',
    });
    return;
  }

  try {
    const game = getSharedGame(shareId);

    if (!game) {
      res.status(404).json({
        error: 'NOT_FOUND',
        message: 'Game not found',
      });
      return;
    }

    res.json(game);
  } catch (error) {
    logger.error({ event: 'Game::GetError', error, shareId }, 'Failed to get shared game');
    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to retrieve game',
    });
  }
});

gamesRouter.delete(
  '/:shareId',
  (req: Request<{ shareId: string }, object, RevokeBody>, res: Response) => {
    const { shareId } = req.params;
    const { ownerToken } = req.body;

    if (!isValidShareId(shareId)) {
      res.status(400).json({
        error: 'INVALID_SHARE_ID',
        message: 'Invalid share ID format',
      });
      return;
    }

    if (!ownerToken) {
      res.status(400).json({
        error: 'MISSING_TOKEN',
        message: 'Owner token is required',
      });
      return;
    }

    try {
      const success = revokeSharing(shareId, ownerToken);

      if (!success) {
        res.status(401).json({
          error: 'UNAUTHORIZED',
          message: 'Invalid owner token or game not found',
        });
        return;
      }

      res.status(204).send();
    } catch (error) {
      logger.error({ event: 'Game::RevokeError', error, shareId }, 'Failed to revoke sharing');
      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Failed to revoke sharing',
      });
    }
  }
);
