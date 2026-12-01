import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publishRelease } from '../../scripts/release/publish-release.mjs';

const repository = { owner: 'IamSebastianDev', repo: 'patchable' };
const commit = 'abc123';
const tag = 'v0.1.0';
const notes = 'A bundled release.';

const missing = async () => {
  throw Object.assign(new Error('Not found'), { status: 404 });
};

await test('creates one product tag and release, then reuses both when retried', async () => {
  const refs = [];
  const releases = [];
  const github = {
    rest: {
      git: {
        getRef: async () => (refs.length ? { data: { object: { sha: commit } } } : missing()),
        createRef: async (ref) => refs.push(ref),
      },
      repos: {
        getReleaseByTag: async () => (releases.length ? { data: releases[0] } : missing()),
        createRelease: async (release) => releases.push(release),
      },
    },
  };

  await publishRelease({ github, repository, commit, tag, notes });
  await publishRelease({ github, repository, commit, tag, notes });
  assert.deepEqual(refs, [{ ...repository, ref: 'refs/tags/v0.1.0', sha: commit }]);
  assert.deepEqual(releases, [
    {
      ...repository,
      tag_name: tag,
      target_commitish: commit,
      name: 'Patchable v0.1.0',
      body: notes,
    },
  ]);
});

await test('recovers when the tag was created but creating the GitHub release failed', async () => {
  const releases = [];
  const github = {
    rest: {
      git: { getRef: async () => ({ data: { object: { sha: commit } } }) },
      repos: {
        getReleaseByTag: missing,
        createRelease: async (release) => releases.push(release),
      },
    },
  };
  await publishRelease({ github, repository, commit, tag, notes });
  assert.equal(releases.length, 1);
});

await test('refuses to move an existing tag or hide an API failure', async () => {
  const github = {
    rest: { git: { getRef: async () => ({ data: { object: { sha: 'another-commit' } } }) } },
  };
  await assert.rejects(
    publishRelease({ github, repository, commit, tag, notes }),
    /refusing to move/,
  );

  const failure = new Error('Forbidden');
  const forbidden = {
    rest: {
      git: {
        getRef: async () => {
          throw failure;
        },
      },
    },
  };
  await assert.rejects(
    publishRelease({ github: forbidden, repository, commit, tag, notes }),
    failure,
  );
});
