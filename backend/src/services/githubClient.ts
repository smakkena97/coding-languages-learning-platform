import { env } from '../config/env.js';

type GitHubUser = {
  id: number;
  login: string;
};

const GH_API = 'https://api.github.com';

export const mapGitHubError = (status: number, body: string) => {
  if (status === 401 || status === 403) {
    return 'GitHub authorization failed. Reconnect your GitHub account.';
  }
  if (status === 404) {
    return 'Repository or branch was not found on GitHub.';
  }
  if (status === 409) {
    return 'GitHub reported a branch conflict. Sync latest branch head and retry.';
  }
  if (status >= 500) {
    return 'GitHub is temporarily unavailable. Retry shortly.';
  }
  return `GitHub request failed: ${body}`;
};

const ghRequest = async <T>(url: string, init: RequestInit = {}, token?: string): Promise<T> => {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'learning-platform'
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...init,
    headers: {
      ...headers,
      ...(init.headers as Record<string, string> | undefined)
    }
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(mapGitHubError(response.status, body));
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json() as Promise<T>;
};

export const githubClient = {
  async exchangeCodeForToken(code: string): Promise<string> {
    const res = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        client_id: env.githubClientId,
        client_secret: env.githubClientSecret,
        code,
        redirect_uri: env.githubRedirectUri
      })
    });

    if (!res.ok) {
      throw new Error('Unable to exchange OAuth code');
    }

    const data = (await res.json()) as { access_token?: string };
    if (!data.access_token) {
      throw new Error('Missing access token from GitHub OAuth response');
    }

    return data.access_token;
  },

  getCurrentUser(token: string) {
    return ghRequest<GitHubUser>(`${GH_API}/user`, {}, token);
  },

  createFork(token: string, owner: string, repo: string) {
    return ghRequest<{ full_name: string; html_url: string; default_branch: string }>(
      `${GH_API}/repos/${owner}/${repo}/forks`,
      { method: 'POST' },
      token
    );
  },

  getBranchHead(token: string, owner: string, repo: string, branch: string) {
    return ghRequest<{ object: { sha: string } }>(
      `${GH_API}/repos/${owner}/${repo}/git/ref/heads/${branch}`,
      {},
      token
    );
  },

  async createCommitAndPush(
    token: string,
    owner: string,
    repo: string,
    branch: string,
    message: string,
    changedFiles: Array<{ path: string; content: string }>
  ) {
    const head = await this.getBranchHead(token, owner, repo, branch);
    const baseTree = await ghRequest<{ tree: { sha: string } }>(
      `${GH_API}/repos/${owner}/${repo}/git/commits/${head.object.sha}`,
      {},
      token
    );

    const tree = await ghRequest<{ sha: string }>(`${GH_API}/repos/${owner}/${repo}/git/trees`, {
      method: 'POST',
      body: JSON.stringify({
        base_tree: baseTree.tree.sha,
        tree: changedFiles.map((file) => ({
          path: file.path,
          mode: '100644',
          type: 'blob',
          content: file.content
        }))
      })
    }, token);

    const commit = await ghRequest<{ sha: string }>(`${GH_API}/repos/${owner}/${repo}/git/commits`, {
      method: 'POST',
      body: JSON.stringify({
        message,
        tree: tree.sha,
        parents: [head.object.sha]
      })
    }, token);

    await ghRequest(
      `${GH_API}/repos/${owner}/${repo}/git/refs/heads/${branch}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ sha: commit.sha, force: false })
      },
      token
    );

    return commit.sha;
  }
};
