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
