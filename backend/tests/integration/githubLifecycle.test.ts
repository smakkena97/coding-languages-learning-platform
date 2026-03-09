import request from 'supertest';
import express from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { queryMock } = vi.hoisted(() => ({ queryMock: vi.fn() }));

vi.mock('../../src/middleware/auth.js', () => ({
  authMiddleware: (req: any, _res: any, next: any) => {
    req.user = { userId: 'user-1', email: 'learner@example.com' };
    next();
  }
}));

vi.mock('../../src/db/pool.js', () => ({
  pool: {
    query: queryMock
  }
}));

vi.mock('../../src/services/githubClient.js', () => ({
  githubClient: {
    exchangeCodeForToken: vi.fn().mockResolvedValue('gho_123'),
    getCurrentUser: vi.fn().mockResolvedValue({ id: 77, login: 'octolearner' })
  }
}));

import { githubRouter } from '../../src/modules/github/routes.js';

describe('GitHub connect/disconnect lifecycle', () => {
  const app = express();
  app.use(express.json());
  app.use('/github', githubRouter);

  beforeEach(() => {
    queryMock.mockReset();
  });

  it('connects and disconnects account', async () => {
    queryMock.mockResolvedValueOnce({ rowCount: 1, rows: [] });

    const connect = await request(app)
      .post('/github/connect')
      .set('Authorization', 'Bearer fake')
      .send({ code: 'oauth-code' });

    expect(connect.status).toBe(201);
    expect(connect.body.connected).toBe(true);

    queryMock.mockResolvedValueOnce({ rowCount: 1, rows: [] });

    const disconnect = await request(app)
      .post('/github/disconnect')
      .set('Authorization', 'Bearer fake')
      .send({});

    expect(disconnect.status).toBe(200);
    expect(disconnect.body.connected).toBe(false);
  });
});
