import { describe, expect, it } from 'vitest';
import { validateCommitRequest } from '../../src/utils/commitValidation.js';

describe('validateCommitRequest', () => {
  it('accepts valid payload with default branch behavior', () => {
    const parsed = validateCommitRequest({
      message: 'feat: add hello world',
      changedFiles: [{ path: 'main.py', content: 'print("hi")' }]
    });

    expect(parsed.message).toBe('feat: add hello world');
    expect(parsed.branch).toBeUndefined();
  });

  it('rejects invalid branch characters', () => {
    expect(() =>
      validateCommitRequest({
        message: 'test commit',
        branch: 'bad branch name',
        changedFiles: [{ path: 'index.js', content: 'console.log(1)' }]
      })
    ).toThrow();
  });
});
