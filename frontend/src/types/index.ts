export type Track = {
  id: string;
  name: string;
  slug: 'python' | 'sql' | 'javascript' | 'go';
  description: string;
};

export type RepoState = {
  repoUrl: string;
  branch: string;
  lastCommitSha: string | null;
  syncStatus: 'in_sync' | 'behind' | 'conflict' | 'unknown';
};
