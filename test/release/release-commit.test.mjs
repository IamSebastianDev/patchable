import assert from 'node:assert/strict';
import { test } from 'node:test';
import { releaseCommit } from '../../scripts/release/release-commit.mjs';

const repository = 'IamSebastianDev/patchable';
const pullRequest = {
  merged: true,
  merge_commit_sha: 'abc123',
  head: { ref: 'changeset-release/main', repo: { full_name: repository } },
  base: { ref: 'main', repo: { full_name: repository } },
  user: { login: 'github-actions[bot]', type: 'Bot' },
};

await test('selects the immutable merge SHA for both the original release and a later retry', () => {
  assert.equal(releaseCommit({ pullRequest, repository }), 'abc123');
  const appPullRequest = { ...pullRequest, user: { login: 'release-app[bot]', type: 'Bot' } };
  assert.equal(releaseCommit({ pullRequest: appPullRequest, repository }), 'abc123');
});

await test('rejects closed PRs, feature merges, forks, other targets, and human impersonation', () => {
  const invalid = [
    { ...pullRequest, merged: false },
    { ...pullRequest, merge_commit_sha: null },
    { ...pullRequest, head: { ...pullRequest.head, ref: 'feature' } },
    { ...pullRequest, head: { ...pullRequest.head, repo: { full_name: 'someone/fork' } } },
    { ...pullRequest, base: { ...pullRequest.base, ref: 'other' } },
    { ...pullRequest, user: { login: 'maintainer', type: 'User' } },
  ];

  for (const candidate of invalid) {
    assert.throws(() => releaseCommit({ pullRequest: candidate, repository }), /merged Changesets/);
  }
});
