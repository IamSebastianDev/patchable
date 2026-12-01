import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { releaseProject } from '../fixtures/release-project.mjs';

await test('temporary repositories stay isolated when invoked from a Git hook', (context) => {
  const parent = releaseProject(context);
  const head = parent.run('git', ['rev-parse', 'HEAD']);
  const fixture = pathToFileURL(resolve('test/fixtures/release-project.mjs')).href;
  const code = `
    import { realpathSync } from 'node:fs';
    import { releaseProject } from ${JSON.stringify(fixture)};
    const cleanup = [];
    try {
      const project = releaseProject({ after: (dispose) => cleanup.push(dispose) });
      console.log(JSON.stringify({
        directory: realpathSync(project.directory),
        worktree: realpathSync(project.run('git', ['rev-parse', '--show-toplevel']).trim()),
      }));
    } finally {
      cleanup.forEach((dispose) => dispose());
    }
  `;
  const output = execFileSync(process.execPath, ['--input-type=module', '-e', code], {
    encoding: 'utf8',
    env: {
      ...parent.environment,
      GIT_DIR: join(parent.directory, '.git'),
      GIT_COMMON_DIR: join(parent.directory, '.git'),
      GIT_WORK_TREE: parent.directory,
      GIT_INDEX_FILE: join(parent.directory, '.git/index'),
    },
  });
  const { directory, worktree } = JSON.parse(output);
  assert.equal(worktree, directory);
  assert.equal(parent.run('git', ['rev-parse', 'HEAD']), head);
  assert.equal(parent.run('git', ['status', '--porcelain']), '');
});
