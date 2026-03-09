import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../../db/pool.js';
import { AuthedRequest, authMiddleware } from '../../middleware/auth.js';
import { githubClient } from '../../services/githubClient.js';
import { decryptToken, encryptToken } from '../../utils/crypto.js';

const connectSchema = z.object({
  code: z.string().min(1)
});

export const githubRouter = Router();
githubRouter.use(authMiddleware);

githubRouter.post('/connect', async (req: AuthedRequest, res) => {
  const parsed = connectSchema.safeParse(req.body);
  if (!parsed.success || !req.user) {
    return res.status(400).json({ error: 'Invalid connect payload' });
  }

  const oauthToken = await githubClient.exchangeCodeForToken(parsed.data.code);
  const githubUser = await githubClient.getCurrentUser(oauthToken);
  const encrypted = encryptToken(oauthToken);

  await pool.query(
    `INSERT INTO github_connections (user_id, github_user_id, github_username, token_ref, encrypted_token, iv, auth_tag, scopes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (user_id)
     DO UPDATE SET github_user_id = EXCLUDED.github_user_id,
                   github_username = EXCLUDED.github_username,
                   token_ref = EXCLUDED.token_ref,
                   encrypted_token = EXCLUDED.encrypted_token,
                   iv = EXCLUDED.iv,
                   auth_tag = EXCLUDED.auth_tag,
                   scopes = EXCLUDED.scopes,
                   connected_at = NOW()`,
    [
      req.user.userId,
      String(githubUser.id),
      githubUser.login,
      encrypted.tokenRef,
      encrypted.encryptedToken,
      encrypted.iv,
      encrypted.authTag,
      ['repo']
    ]
  );

  return res.status(201).json({ connected: true, username: githubUser.login });
});

githubRouter.post('/disconnect', async (req: AuthedRequest, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  await pool.query('DELETE FROM github_connections WHERE user_id = $1', [req.user.userId]);
  return res.json({ connected: false });
});

githubRouter.get('/status', async (req: AuthedRequest, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const result = await pool.query(
    `SELECT github_user_id, github_username, scopes, connected_at, token_ref
     FROM github_connections WHERE user_id = $1`,
    [req.user.userId]
  );

  if (!result.rowCount) {
    return res.json({ connected: false });
  }

  const row = result.rows[0];
  return res.json({
    connected: true,
    githubUserId: row.github_user_id,
    username: row.github_username,
    scopes: row.scopes,
    connectedAt: row.connected_at,
    tokenRef: row.token_ref
  });
});

export const getGitHubTokenForUser = async (userId: string) => {
  const result = await pool.query(
    'SELECT encrypted_token, iv, auth_tag FROM github_connections WHERE user_id = $1',
    [userId]
  );

  if (!result.rowCount) {
    throw new Error('GitHub account is not connected');
  }

  const row = result.rows[0];
  return decryptToken(row.encrypted_token, row.iv, row.auth_tag);
};
