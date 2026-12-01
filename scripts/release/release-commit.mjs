/** Only a merged, same-repository Release PR can nominate a production commit. */
export const releaseCommit = ({ pullRequest, repository }) => {
  const { merged, merge_commit_sha: commit, head, base, user } = pullRequest;

  if (
    !merged ||
    !commit ||
    head.ref !== 'changeset-release/main' ||
    head.repo?.full_name !== repository ||
    base.ref !== 'main' ||
    base.repo.full_name !== repository ||
    user.type !== 'Bot'
  ) {
    throw new Error('Production requires a merged Changesets Release PR into main.');
  }

  return commit;
};
