import assert from 'node:assert/strict';
import { test } from 'node:test';
import { productRelease } from '../../scripts/release/product-release.mjs';

const application = {
  version: '0.2.0',
  previousVersion: '0.1.0',
  changelog:
    '# Application\n\n## 0.2.0\n\n### Minor Changes\n\n- A new feature.\n\n## 0.1.0\n\n- Old notes.\n',
};

await test('bundles only the released version and includes identical product notes once', () => {
  assert.deepEqual(productRelease({ studio: application, site: application }), {
    version: '0.2.0',
    tag: 'v0.2.0',
    notes: '### Minor Changes\n\n- A new feature.',
  });

  const site = {
    ...application,
    changelog: application.changelog.replace('A new feature', 'Site fix'),
  };
  const { notes } = productRelease({ studio: application, site });
  assert.match(notes, /A new feature/);
  assert.match(notes, /Site fix/);
  assert.doesNotMatch(notes, /Old notes/);
});

await test('rejects unequal, unchanged, decreasing, prerelease, and undocumented versions', () => {
  const invalid = [
    { ...application, version: '0.3.0' },
    { ...application, previousVersion: '0.2.0' },
    { ...application, previousVersion: '0.3.0' },
  ];

  for (const site of invalid) {
    assert.throws(() => productRelease({ studio: application, site }));
  }

  const prerelease = { ...application, version: '0.2.0-beta.0' };
  assert.throws(
    () => productRelease({ studio: prerelease, site: prerelease }),
    /stable application/,
  );
  const undocumented = { ...application, changelog: '# Application\n\n## 0.1.0\n\n- Old notes.' };
  assert.throws(
    () => productRelease({ studio: undocumented, site: undocumented }),
    /Missing release notes/,
  );
});
