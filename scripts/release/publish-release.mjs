const existing = async (request) => {
  try {
    return await request();
  } catch (error) {
    if (error.status !== 404) throw error;
    return undefined;
  }
};

/** Retrying a failed deployment reuses its tag and release, and never moves a tag. */
export const publishRelease = async ({ github, repository, commit, tag, notes }) => {
  const ref = `tags/${tag}`;
  const tagged = await existing(() => github.rest.git.getRef({ ...repository, ref }));

  if (tagged && tagged.data.object.sha !== commit) {
    throw new Error(`${tag} already points to a different commit; refusing to move it.`);
  }

  if (!tagged) {
    await github.rest.git.createRef({ ...repository, ref: `refs/${ref}`, sha: commit });
  }

  const released = await existing(() => github.rest.repos.getReleaseByTag({ ...repository, tag }));

  if (released) return;

  await github.rest.repos.createRelease({
    ...repository,
    tag_name: tag,
    target_commitish: commit,
    name: `Patchable ${tag}`,
    body: notes,
  });
};
