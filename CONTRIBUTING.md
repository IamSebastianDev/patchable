# Contributing

Build and test your work in the Studio, export its JSON, and open a pull request:

- Modules go in `community/modules/<module-name>.json`.
- Patches go in `community/patches/<patch-name>.patch.json`.

No TypeScript conversion or code registration is needed. Follow
[Share your module](apps/site/docs/docs/first-module/share.md) or
[Share a patch](apps/site/docs/docs/share-a-patch.md).
Both guides are also available on the [docs site](https://patchable.cv/docs).

Community module PRs cannot change the UI. If the current controls, themes, or
styles are insufficient, open an issue first. Agree on any extension before
implementing it, keep that platform work separate, and link it to the issue.
Both the extension and the module will receive closer scrutiny.

Describe what your contribution does, how to test it, and anything it adapts.
Mention custom firmware so reviewers can examine it. Contributions use the
repository's [AGPL licence](LICENSE); include credits for material you adapt.

For platform changes, follow [AGENTS.md](AGENTS.md) and run `npm run check`.
Use the Node version in `.nvmrc` and install Google Chrome for browser tests.
Report bugs through [GitHub issues](https://github.com/IamSebastianDev/patchable/issues).

## Release notes

For a change users will receive, run `npm run changeset`, select the affected
applications (`@patchable/studio`, `@patchable/site`, or both), choose a bump, and
write a short note describing the result for users. Commit the generated
`.changeset/*.md` file in the same PR. Do not edit application versions or
changelogs yourself.

- **patch**: fixes, polish, and compatible improvements to existing behavior.
- **minor**: new features, modules, or patches; also breaking changes before 1.0.
  Describe any migration in the release note. Use a major bump only for an
  explicitly agreed 1.0 release.

Studio and the site share a version. The largest bump among accumulated
changesets wins; several patch changesets produce one patch release.

Describe shared package changes against the applications they affect. For
example, a fix in `@patchable/runtime` affects Studio; a module or panel change
also affects the site's live examples and catalog, so select both. Changes to
community modules or patches should select both too. The private library
packages are not offered for versioning and are never published.

Tests, tooling, and contributor-only documentation usually need no changeset;
say why in the PR. Changes to the published docs need a site changeset. A
maintainer reviews the choice of applications and bump with the code.

Feature PRs accumulate in one Release PR; merging a feature PR does not deploy
production. Maintainers choose when to ship by merging the Release PR. See
[Releasing](docs/releasing.md) for setup, checks, deployment, and retries.
