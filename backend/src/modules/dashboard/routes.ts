import { Router } from 'express';
import { pool } from '../../db/pool.js';
import { AuthedRequest, authMiddleware } from '../../middleware/auth.js';

export const dashboardRouter = Router();
dashboardRouter.use(authMiddleware);

dashboardRouter.get('/summary', async (req: AuthedRequest, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const [lessonProgress, quizAttempts, projects] = await Promise.all([
    pool.query('SELECT COUNT(*)::int AS completed FROM lesson_progress WHERE user_id = $1', [req.user.userId]),
    pool.query(
      'SELECT COALESCE(MAX(score), 0) AS best_score, COUNT(*)::int AS attempts FROM quiz_attempts WHERE user_id = $1',
      [req.user.userId]
    ),
    pool.query('SELECT id, track_id, title, status FROM projects WHERE user_id = $1 ORDER BY created_at DESC', [req.user.userId])
  ]);

  return res.json({
    lessonsCompleted: lessonProgress.rows[0].completed,
    quizStats: quizAttempts.rows[0],
    projects: projects.rows
  });
});
