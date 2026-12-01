import { execFileSync } from 'node:child_process';
import {
  cpSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

/** A real workspace and Git history, without the application's dependencies or builds. */
export const releaseProject = (context) => {
  // Git hooks export repository locations. Child Git and Changesets commands must
  // discover the fixture's repository instead of inheriting the caller's one.
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_')),
  );
  const directory = mkdtempSync(join(tmpdir(), 'patchable-release-'));
  context.after(() => rmSync(directory, { recursive: true, force: true }));

  const write = (path, content) => {
    mkdirSync(dirname(join(directory, path)), { recursive: true });
    writeFileSync(join(directory, path), content);
  };
  const read = (path) => readFileSync(join(directory, path), 'utf8');
  const json = (path) => JSON.parse(read(path));
  const run = (command, args) =>
    execFileSync(command, args, {
      cwd: directory,
      env: environment,
      encoding: 'utf8',
      stdio: 'pipe',
    });

  const { workspaces, packageManager } = JSON.parse(readFileSync('package.json', 'utf8'));
  write(
    'package.json',
    JSON.stringify({ name: 'release-fixture', private: true, workspaces, packageManager }),
  );
  write('package-lock.json', JSON.stringify({ lockfileVersion: 3, packages: {} }));

  const paths = globSync(workspaces.map((path) => `${path}/package.json`));

  for (const path of paths) {
    const { name, private: privatePackage } = JSON.parse(readFileSync(path, 'utf8'));
    write(path, JSON.stringify({ name, version: '0.0.0', private: privatePackage }));
  }

  mkdirSync(join(directory, '.changeset'), { recursive: true });
  cpSync('.changeset/config.json', join(directory, '.changeset/config.json'));
  run('git', ['init', '-q']);
  run('git', ['add', '.']);
  run('git', [
    '-c',
    'user.name=Release Test',
    '-c',
    'user.email=test@example.com',
    'commit',
    '-qm',
    'Initial',
  ]);

  const version = () =>
    run(process.execPath, [resolve('node_modules/@changesets/cli/bin.js'), 'version']);

  return { directory, environment, paths, write, read, json, run, version };
};
