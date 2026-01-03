import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { setupTestDb } from './setup.js';
import { app } from '../src/app.js';

setupTestDb();

describe('Health API', () => {
  it('GET /api/health returns ok status', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });
});

describe('Metrics API', () => {
  it('GET /api/metrics returns metrics data', async () => {
    const res = await request(app).get('/api/metrics');

    expect(res.status).toBe(200);
    expect(res.body.totalRequests).toBeDefined();
    expect(res.body.uptime).toBeDefined();
    expect(res.body.startTime).toBeDefined();
  });
});

describe('Games API', () => {
  const validGame = {
    boardSize: 9,
    moves: [
      { type: 'place', position: { x: 4, y: 4 }, color: 'black', timestamp: '2024-01-01T00:00:00Z' },
      { type: 'place', position: { x: 5, y: 5 }, color: 'white', timestamp: '2024-01-01T00:01:00Z' },
    ],
    title: 'Test Game',
  };

  describe('POST /api/games', () => {
    it('creates a shared game successfully', async () => {
      const res = await request(app).post('/api/games').send(validGame);

      expect(res.status).toBe(201);
      expect(res.body.shareId).toBeDefined();
      expect(res.body.shareId).toMatch(/^[A-Za-z0-9]{8}$/);
      expect(res.body.ownerToken).toBeDefined();
      expect(res.body.url).toContain(res.body.shareId);
    });

    it('rejects invalid board size', async () => {
      const res = await request(app)
        .post('/api/games')
        .send({ ...validGame, boardSize: 10 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('INVALID_BOARD_SIZE');
    });

    it('rejects missing board size', async () => {
      const { boardSize: _, ...gameWithoutSize } = validGame;
      const res = await request(app).post('/api/games').send(gameWithoutSize);

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('INVALID_BOARD_SIZE');
    });

    it('rejects non-array moves', async () => {
      const res = await request(app)
        .post('/api/games')
        .send({ ...validGame, moves: 'not an array' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('INVALID_MOVES');
    });

    it('accepts game without title', async () => {
      const { title: _, ...gameWithoutTitle } = validGame;
      const res = await request(app).post('/api/games').send(gameWithoutTitle);

      expect(res.status).toBe(201);
      expect(res.body.shareId).toBeDefined();
    });

    it('accepts all valid board sizes', async () => {
      for (const size of [9, 13, 19]) {
        const res = await request(app)
          .post('/api/games')
          .send({ ...validGame, boardSize: size });

        expect(res.status).toBe(201);
      }
    });
  });

  describe('GET /api/games/:shareId', () => {
    it('retrieves a shared game', async () => {
      // First create a game
      const createRes = await request(app).post('/api/games').send(validGame);
      const { shareId } = createRes.body;

      // Then retrieve it
      const res = await request(app).get(`/api/games/${shareId}`);

      expect(res.status).toBe(200);
      expect(res.body.shareId).toBe(shareId);
      expect(res.body.boardSize).toBe(validGame.boardSize);
      expect(res.body.moves).toHaveLength(validGame.moves.length);
      expect(res.body.title).toBe(validGame.title);
      expect(res.body.createdAt).toBeDefined();
    });

    it('returns 404 for non-existent game', async () => {
      const res = await request(app).get('/api/games/deadbeef');

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('NOT_FOUND');
    });

    it('rejects invalid share ID format', async () => {
      const res = await request(app).get('/api/games/invalid-id-format');

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('INVALID_SHARE_ID');
    });

    it('rejects too short share ID', async () => {
      const res = await request(app).get('/api/games/abc');

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('INVALID_SHARE_ID');
    });
  });

  describe('DELETE /api/games/:shareId', () => {
    it('revokes sharing with valid owner token', async () => {
      // Create a game
      const createRes = await request(app).post('/api/games').send(validGame);
      const { shareId, ownerToken } = createRes.body;

      // Verify it exists
      const getRes1 = await request(app).get(`/api/games/${shareId}`);
      expect(getRes1.status).toBe(200);

      // Delete it
      const deleteRes = await request(app)
        .delete(`/api/games/${shareId}`)
        .send({ ownerToken });

      expect(deleteRes.status).toBe(204);

      // Verify it's gone
      const getRes2 = await request(app).get(`/api/games/${shareId}`);
      expect(getRes2.status).toBe(404);
    });

    it('rejects invalid owner token', async () => {
      // Create a game
      const createRes = await request(app).post('/api/games').send(validGame);
      const { shareId } = createRes.body;

      // Try to delete with wrong token
      const res = await request(app)
        .delete(`/api/games/${shareId}`)
        .send({ ownerToken: 'wrong-token' });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('UNAUTHORIZED');
    });

    it('rejects missing owner token', async () => {
      const createRes = await request(app).post('/api/games').send(validGame);
      const { shareId } = createRes.body;

      const res = await request(app).delete(`/api/games/${shareId}`).send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('MISSING_TOKEN');
    });

    it('returns 401 for non-existent game', async () => {
      const res = await request(app)
        .delete('/api/games/deadbeef')
        .send({ ownerToken: 'some-token' });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('UNAUTHORIZED');
    });
  });
});

describe('404 Handler', () => {
  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/unknown');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('NOT_FOUND');
  });
});
