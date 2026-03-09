export type GitHubConnection = {
  userId: string;
  githubUserId: string;
  username: string;
  tokenRef: string;
  scopes: string[];
  connectedAt: string;
};

export type CommitFileChange = {
  path: string;
  content: string;
};

export type CommitRequest = {
  message: string;
  changedFiles: CommitFileChange[];
  branch?: string;
};

export type CommitResult = {
  commitSha: string;
  branch: string;
  status: 'success' | 'failed';
  error?: string;
};

export type RepoState = {
  repoUrl: string;
  branch: string;
  lastCommitSha: string | null;
  syncStatus: 'in_sync' | 'behind' | 'conflict' | 'unknown';
};
