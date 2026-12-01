import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { productRelease } from './product-release.mjs';

const application = (name) => {
  const path = `apps/${name}/package.json`;
  const { version } = JSON.parse(readFileSync(path, 'utf8'));
  const { version: previousVersion } = JSON.parse(
    execFileSync('git', ['show', `HEAD^:${path}`], { encoding: 'utf8' }),
  );
  const changelog = readFileSync(`apps/${name}/CHANGELOG.md`, 'utf8');

  return { version, previousVersion, changelog };
};

const { version, tag, notes } = productRelease({
  studio: application('studio'),
  site: application('site'),
});

writeFileSync('.release-notes.md', `${notes}\n`);
appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\ntag=${tag}\n`);
