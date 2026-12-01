# Releasing Patchable

Studio and the site share one version and ship together. Changesets writes the
versions and changelogs; [one workflow](../.github/workflows/release.yml) does the
rest. Nothing is published to npm.

## Versions and notes

Run `npm run changeset` on a feature branch and commit the generated file.
[Contributing](../CONTRIBUTING.md#release-notes) covers which applications to
select. Before 1.0, use patch for fixes and minor for features and breaking
changes. `npm run changeset -- status` shows what is pending.

## Shipping

Every push to `main` runs **Release**:

- With changesets pending, it creates or updates the `changeset-release/main` PR.
- Otherwise, if the current version has no GitHub release, it runs `npm run check`,
  deploys Studio and the site, then creates the tag and release `v<version>`.
- Otherwise it does nothing.

So merging the Release PR ships it.

| Application | Worker | URL |
| --- | --- | --- |
| Studio | `patchable-studio` | <https://rack.patchable.cv> |
| Site | `patchable-site` | <https://patchable.cv> |

## When a release fails

Use **Re-run failed jobs** on the failed run; it ships the same commit. The
version stays unreleased until both deployments succeed, so a later push to
`main` without a changeset would also ship, under that same version. To fix a
code problem, add a changeset with the fix and merge the next Release PR.

## Setup

- **Settings → Actions → General**: allow Actions to create pull requests.
- Secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` (the **Edit
  Cloudflare Workers** token template, including the `patchable.cv` zone), as
  repository or `production` environment secrets.
- Keep the Workers disconnected from Git under **Settings → Build** in Cloudflare.
  Workers Builds would otherwise deploy every push, bypassing releases.
- Optional: a GitHub App with Contents and Pull requests write access, as variable
  `RELEASE_APP_ID` and secret `RELEASE_APP_PRIVATE_KEY`, lets CI run on the
  Release PR by itself. Without it, select **Approve workflows to run** on the PR.
