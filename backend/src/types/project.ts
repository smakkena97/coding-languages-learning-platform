export type ProjectRepoLink = {
  projectId: string;
  templateRepo: string;
  forkRepo: string;
  defaultBranch: string;
  lastSyncedSha: string | null;
};
