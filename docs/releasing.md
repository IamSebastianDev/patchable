# Releasing Patchable

Patchable versions its two applications together. All workspaces remain private;
there is no npm publishing command or npm credential in this pipeline. Changesets
uses a fixed group for `@patchable/studio` and `@patchable/site`, versions private
applications, and leaves library packages out of the release plan.

## Versions and notes

The first product release is **0.1.0**. The setup changeset advances the current
0.0.0 application placeholders to 0.1.0 in the first Release PR; merging the setup
itself does not release anything. Before 1.0, use patch for fixes and compatible
polish, and minor for features and breaking changes. Explain migrations in the
notes. Reserve major for an agreed 1.0 release. Changesets applies the largest
requested bump once, regardless of how many PRs have accumulated.

Run `npm run changeset` on feature branches and commit the generated file. Select
the applications affected, including changes to their private shared packages.
[Contributing](../CONTRIBUTING.md#release-notes) gives examples. To inspect the
combined plan without changing files, run `npm run changeset -- status`.

## One-time rollout

Complete these steps before the first production release. The repository alone
cannot change Cloudflare Builds settings; they are not stored in Wrangler.

1. In GitHub **Settings → Actions → General**, allow Actions to create pull
   requests. The Release PR job needs `contents: write` and
   `pull-requests: write`. Release preparation reads contents and PRs; the tag
   and GitHub release job needs `contents: write`; deployment reads contents.
   Keep CI required on `main` and restrict who can merge releases or dispatch
   the Release workflow. Permit the release automation to update its own
   `changeset-release/main` branch.
2. For automatic checks on the generated Release PR, create a GitHub App with
   repository **Contents: read and write** and **Pull requests: read and write**,
   install it on this repository, and set repository variable `RELEASE_APP_ID`
   and secret `RELEASE_APP_PRIVATE_KEY`. The workflow mints a short-lived token.
   Without these optional credentials it uses `GITHUB_TOKEN`. GitHub creates
   approval-required PR workflow runs when that token opens or updates the PR;
   a maintainer with write access must select **Approve workflows to run** in
   the PR's merge box to start them. Check for pending approval after each
   automation update, and do not bypass required checks. A human merge triggers
   the Release workflow in either setup. See GitHub's
   [workflow trigger rules](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow#triggering-a-workflow-from-a-workflow).
3. Add repository Actions secrets `CLOUDFLARE_ACCOUNT_ID` and
   `CLOUDFLARE_API_TOKEN`. Use Cloudflare's **Edit Cloudflare Workers** token
   template, scoped to the owning account and the `patchable.cv` zone, including
   Workers Scripts edit and the route/zone permissions required by the existing
   custom domains. No token belongs in Git or a Wrangler file. The deployment
   jobs use the `production` GitHub environment; environment secrets may be used
   instead of repository secrets. Restrict its deployment branches to `main`
   and add reviewers there if desired.
4. In Cloudflare **Workers & Pages**, for **each** of `patchable-studio` and
   `patchable-site`, open **Settings → Build** and disconnect the Git repository
   from Workers Builds. This stops Cloudflare's push-driven production builds;
   it does not delete the Worker, deployed assets, or its domains. Remove any
   other production deploy hooks or CI jobs for these Workers. Cancel queued or
   running automatic production builds before proceeding. The existing
   `apps/*/wrangler.toml` files remain the deployment configuration.
5. Verify both Workers no longer have an automatic production Git trigger, then
   set repository Actions variable
   **`CLOUDFLARE_AUTOMATIC_DEPLOYMENTS_DISABLED=true`**. Until this acknowledgement
   exists, Release fails before creating a tag, release, or production deployment.
   This is a rollout gate, not a way to change Cloudflare settings. Record the
   completion of these dashboard steps in the rollout PR. Reconnecting Workers
   Builds requires removing this acknowledgement first.

No live secrets or dashboard settings are provisioned by this source change.
The acknowledgement must reflect the actual Cloudflare state. PR validation
continues in GitHub CI; the pipeline does not add production deployment to PR
builds.

## Shipping

Every push to `main` runs **Release PR**. When changesets are pending, it creates
or updates the single `changeset-release/main` PR with both version changes,
application changelogs, consumed changesets, and the refreshed npm lockfile.
`npm run version:apps` performs those updates; contributors normally do not run
it themselves. With no pending releases, the workflow does nothing.

Review the combined notes, version, and CI results. Merge the Release PR when
ready. Closing it without merging cannot release anything, and merging an
ordinary feature PR cannot release anything. Release eligibility checks the
merged PR's bot author, source repository, release branch, and `main` target.

**Release** resolves that PR's immutable merge commit, checks out that SHA, and
verifies both application versions increased from its first parent. It then
runs `npm run check`, which builds, type checks, lints, and tests both applications
and the release tooling. It supplies `BUILD_COMMIT` as a Turbo cache input so
Studio Settings names the release merge commit, even if the Release PR's code
was built earlier. Studio uses its package version in Settings; the site embeds
its package version in the `application-version` HTML meta tag.

After checks and the rollout gate pass, Release creates a single lightweight
product tag, such as `v0.1.0`, at that exact commit and a GitHub release containing
both applications' notes. Identical notes are included once. There are no
per-package tags. Two deployment jobs download the artifacts produced by those
checks and run the lockfile's Wrangler against the existing configurations:

| Application | Worker | Production URL |
| --- | --- | --- |
| Studio | `patchable-studio` | <https://rack.patchable.cv> |
| Site | `patchable-site` | <https://patchable.cv> |

Production runs are serialized and never cancelled by a newer run. Both
deployments are attempted even if one fails. Cloudflare cannot switch two
Workers atomically: a failure can temporarily leave them on different releases.
The GitHub release records the checked version; inspect the **Release** workflow
and its two `production` deployment results to confirm both applications shipped.

## Retrying a failed release

Use **Actions → Release → failed run → Re-run failed jobs**. A failed deployment
downloads the original checked artifact and deploys the same commit, with no
version bump. If publishing failed, retrying creates only missing objects; an
existing tag must already point to the release commit and is never moved.

If the artifacts have expired, or a fresh run is needed after fixing credentials
or the rollout gate, use **Actions → Release → Run workflow**, select `main`, and
enter the original **merged Release PR number**. It resolves that PR again,
checks and rebuilds its original merge SHA, and reuses the same version, tag, and
release. It never deploys the latest `main` just because `main` has moved. Retry
only the latest shipped or attempted release; rerunning an older release after a
newer one has shipped would redeploy the older application builds.

Do not add another changeset merely to retry infrastructure. A code fix belongs
in a new feature/fix PR and the next release.

## Upstream references

- [Changesets automation](https://changesets.dev/guide/automating)
- [Fixed application versions](https://changesets.dev/guide/fixed-packages)
- [Versioning private applications](https://changesets.dev/guide/beyond-npm)
- [Cloudflare deployment from GitHub Actions](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)
- [Cloudflare Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
