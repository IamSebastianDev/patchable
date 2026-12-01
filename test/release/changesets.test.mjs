import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { releaseProject } from '../fixtures/release-project.mjs';

await test('accumulates changesets at the largest bump and only versions the private applications', (context) => {
  const project = releaseProject(context);
  project.write('.changeset/fix.md', '---\n"@patchable/studio": patch\n---\n\nFix a Studio bug.\n');
  project.write(
    '.changeset/feature.md',
    '---\n"@patchable/site": minor\n---\n\nAdd a site feature.\n',
  );
  project.version();

  for (const app of ['studio', 'site']) {
    const { version, private: privatePackage } = project.json(`apps/${app}/package.json`);
    assert.equal(version, '0.1.0');
    assert.equal(privatePackage, true);
  }

  assert.match(project.read('apps/studio/CHANGELOG.md'), /Fix a Studio bug/);
  assert.match(project.read('apps/site/CHANGELOG.md'), /Add a site feature/);

  for (const path of project.paths.filter((packagePath) => packagePath.startsWith('packages/'))) {
    assert.equal(project.json(path).version, '0.0.0');
    assert.equal(project.json(path).private, true);
  }

  assert.deepEqual(readdirSync(join(project.directory, '.changeset')), ['config.json']);
  assert.equal(project.run('git', ['tag']), '');

  // The actual version command also refreshes workspace metadata in npm's lockfile.
  project.run('npm', ['install', '--package-lock-only', '--ignore-scripts', '--offline']);
  const lock = project.json('package-lock.json');
  assert.equal(lock.packages['apps/studio'].version, '0.1.0');
  assert.equal(lock.packages['apps/site'].version, '0.1.0');

  // No pending changes means running version again cannot introduce another bump.
  assert.throws(project.version, /Command failed/);
  assert.equal(project.json('apps/studio/package.json').version, '0.1.0');
});

await test('a change naming one application still advances the fixed group together', (context) => {
  const project = releaseProject(context);
  project.write('.changeset/fix.md', '---\n"@patchable/studio": patch\n---\n\nFix the rack.\n');
  project.version();

  for (const app of ['studio', 'site']) {
    assert.equal(project.json(`apps/${app}/package.json`).version, '0.0.1');
  }

  assert.match(project.read('apps/studio/CHANGELOG.md'), /Fix the rack/);
});

await test('prepares notes from the versioned commit and rejects a later feature commit', (context) => {
  const project = releaseProject(context);
  project.write(
    '.changeset/feature.md',
    '---\n"@patchable/studio": minor\n"@patchable/site": minor\n---\n\nShip both apps.\n',
  );
  project.version();
  const commit = () => {
    project.run('git', ['add', '.']);
    project.run('git', [
      '-c',
      'user.name=Release Test',
      '-c',
      'user.email=test@example.com',
      'commit',
      '-qm',
      'Release',
    ]);
  };
  commit();

  const prepare = () =>
    execFileSync(process.execPath, [resolve('scripts/release/prepare-release.mjs')], {
      cwd: project.directory,
      env: { ...project.environment, GITHUB_OUTPUT: join(project.directory, '.release-output') },
      stdio: 'pipe',
    });
  prepare();
  assert.equal(project.read('.release-output'), 'version=0.1.0\ntag=v0.1.0\n');
  assert.equal(project.read('.release-notes.md').match(/Ship both apps/g).length, 1);

  project.write('feature.txt', 'An ordinary feature merge.');
  commit();
  assert.throws(prepare, /increase both application versions/);
});
