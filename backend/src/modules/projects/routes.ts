import { Router } from 'express';
import { pool } from '../../db/pool.js';
import { AuthedRequest, authMiddleware } from '../../middleware/auth.js';
import { getGitHubTokenForUser } from '../github/routes.js';
import { githubClient } from '../../services/githubClient.js';
import { validateCommitRequest } from '../../utils/commitValidation.js';

export const projectsRouter = Router();
projectsRouter.use(authMiddleware);

const parseRepoName = (fullName: string) => {
  const [owner, repo] = fullName.split('/');
  return { owner, repo };
};

projectsRouter.post('/:id/bootstrap-repo', async (req: AuthedRequest, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const projectId = req.params.id;
  const projectResult = await pool.query(
    'SELECT id, template_repo FROM projects WHERE id = $1 AND user_id = $2',
    [projectId, req.user.userId]
  );

  if (!projectResult.rowCount) {
    return res.status(404).json({ error: 'Project not found' });
  }

  const token = await getGitHubTokenForUser(req.user.userId);
  const templateRepo = projectResult.rows[0].template_repo as string;
  const { owner, repo } = parseRepoName(templateRepo);

  const fork = await githubClient.createFork(token, owner, repo);
  const branchHead = await githubClient.getBranchHead(
    token,
    parseRepoName(fork.full_name).owner,
    parseRepoName(fork.full_name).repo,
    fork.default_branch
  );

  await pool.query(
    `INSERT INTO project_repos (project_id, template_repo, fork_repo, default_branch, last_synced_sha)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (project_id)
     DO UPDATE SET fork_repo = EXCLUDED.fork_repo,
                   default_branch = EXCLUDED.default_branch,
                   last_synced_sha = EXCLUDED.last_synced_sha`,
    [projectId, templateRepo, fork.full_name, fork.default_branch, branchHead.object.sha]
  );

  return res.status(201).json({
    projectId,
    forkRepo: fork.full_name,
    repoUrl: fork.html_url,
    defaultBranch: fork.default_branch,
    lastSyncedSha: branchHead.object.sha
  });
});

projectsRouter.post('/:id/commit', async (req: AuthedRequest, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const projectId = req.params.id;

  let parsed;
  try {
    parsed = validateCommitRequest(req.body);
  } catch {
    return res.status(400).json({ error: 'Invalid commit payload' });
  }

  const repoResult = await pool.query(
    'SELECT fork_repo, default_branch FROM project_repos WHERE project_id = $1',
    [projectId]
  );

  if (!repoResult.rowCount) {
    return res.status(404).json({ error: 'Project repo is not bootstrapped' });
  }

  const forkRepo = repoResult.rows[0].fork_repo as string;
  const branch = parsed.branch ?? (repoResult.rows[0].default_branch as string);
  const { owner, repo } = parseRepoName(forkRepo);

  try {
    const token = await getGitHubTokenForUser(req.user.userId);
    const commitSha = await githubClient.createCommitAndPush(
      token,
      owner,
      repo,
      branch,
      parsed.message,
      parsed.changedFiles
    );

    await pool.query(
      `INSERT INTO project_commits (project_id, commit_sha, branch, message, status)
       VALUES ($1, $2, $3, $4, 'success')`,
      [projectId, commitSha, branch, parsed.message]
    );

    await pool.query(
      'UPDATE project_repos SET last_synced_sha = $1, updated_at = NOW() WHERE project_id = $2',
      [commitSha, projectId]
    );

    return res.status(201).json({ commitSha, branch, status: 'success' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown commit error';
    await pool.query(
      `INSERT INTO project_commits (project_id, commit_sha, branch, message, status)
       VALUES ($1, NULL, $2, $3, 'failed')`,
      [projectId, branch, parsed.message]
    );

    return res.status(502).json({ status: 'failed', error: message });
  }
});

projectsRouter.get('/:id/repo-state', async (req: AuthedRequest, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const projectId = req.params.id;
  const result = await pool.query(
    `SELECT pr.fork_repo, pr.default_branch, pr.last_synced_sha
     FROM project_repos pr
     JOIN projects p ON p.id = pr.project_id
     WHERE p.id = $1 AND p.user_id = $2`,
    [projectId, req.user.userId]
  );

  if (!result.rowCount) {
    return res.status(404).json({ error: 'Repo state unavailable' });
  }

  const row = result.rows[0];
  const { owner, repo } = parseRepoName(row.fork_repo);
  const token = await getGitHubTokenForUser(req.user.userId);
  const head = await githubClient.getBranchHead(token, owner, repo, row.default_branch);

  let syncStatus: 'in_sync' | 'behind' | 'conflict' | 'unknown' = 'unknown';
  if (!row.last_synced_sha || row.last_synced_sha === head.object.sha) {
    syncStatus = 'in_sync';
  } else {
    syncStatus = 'behind';
  }

  return res.json({
    repoUrl: `https://github.com/${row.fork_repo}`,
    branch: row.default_branch,
    lastCommitSha: head.object.sha,
    syncStatus
  });
});
