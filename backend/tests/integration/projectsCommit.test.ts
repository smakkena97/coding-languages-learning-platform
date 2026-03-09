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

vi.mock('../../src/modules/github/routes.js', () => ({
  getGitHubTokenForUser: vi.fn().mockResolvedValue('token')
}));

vi.mock('../../src/services/githubClient.js', () => ({
  githubClient: {
    createCommitAndPush: vi.fn().mockResolvedValue('abc123')
  }
}));

import { projectsRouter } from '../../src/modules/projects/routes.js';

describe('POST /projects/:id/commit', () => {
  const app = express();
  app.use(express.json());
  app.use('/projects', projectsRouter);

  beforeEach(() => {
    queryMock.mockReset();
  });

  it('writes commit and returns SHA', async () => {
    queryMock
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ fork_repo: 'user/repo', default_branch: 'main' }] })
      .mockResolvedValueOnce({ rowCount: 1, rows: [] })
      .mockResolvedValueOnce({ rowCount: 1, rows: [] });

    const response = await request(app)
      .post('/projects/project-1/commit')
      .set('Authorization', 'Bearer fake')
      .send({
        message: 'feat: first commit',
        changedFiles: [{ path: 'README.md', content: '# hello' }]
      });

    expect(response.status).toBe(201);
    expect(response.body.commitSha).toBe('abc123');
  });
});
