import { describe, expect, it } from 'vitest';
import { mapGitHubError } from '../../src/services/githubClient.js';

describe('mapGitHubError', () => {
  it('maps auth failures', () => {
    expect(mapGitHubError(401, 'bad credentials')).toContain('Reconnect');
  });

  it('maps conflicts', () => {
    expect(mapGitHubError(409, 'conflict')).toContain('conflict');
  });
});
