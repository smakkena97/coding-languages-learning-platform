import { Router } from 'express';
import { pool } from '../../db/pool.js';
import { AuthedRequest, authMiddleware } from '../../middleware/auth.js';

export const tracksRouter = Router();
tracksRouter.use(authMiddleware);

tracksRouter.get('/', async (_req, res) => {
  const result = await pool.query('SELECT id, name, slug, description FROM tracks ORDER BY name');
  return res.json(result.rows);
});

tracksRouter.get('/:trackId/modules', async (req, res) => {
  const result = await pool.query(
    `SELECT m.id, m.title, m.type, m.position
     FROM modules m
     WHERE m.track_id = $1
     ORDER BY m.position`,
    [req.params.trackId]
  );

  return res.json(result.rows);
});

tracksRouter.post('/lessons/:lessonId/complete', async (req: AuthedRequest, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  await pool.query(
    `INSERT INTO lesson_progress (user_id, lesson_id, completed_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (user_id, lesson_id)
     DO UPDATE SET completed_at = NOW()`,
    [req.user.userId, req.params.lessonId]
  );

  return res.status(201).json({ success: true });
});

tracksRouter.post('/quizzes/:quizId/attempt', async (req: AuthedRequest, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { score, answers } = req.body as { score: number; answers: Record<string, unknown> };

  await pool.query(
    `INSERT INTO quiz_attempts (user_id, quiz_id, score, answers)
     VALUES ($1, $2, $3, $4)`,
    [req.user.userId, req.params.quizId, score, answers]
  );

  return res.status(201).json({ success: true });
});
