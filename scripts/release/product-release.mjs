const versionParts = (version) => {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) {
    throw new Error(`Expected a stable application version, received ${version}.`);
  }

  return version.split('.').map(Number);
};

const versionNotes = ({ version, changelog }) => {
  const section = changelog.split(/^## /m).find((entry) => entry.startsWith(`${version}\n`));
  return section?.slice(version.length).trim() ?? '';
};

/** The merge must advance both applications; a later feature commit is never a release. */
export const productRelease = ({ studio, site }) => {
  const { version } = studio;
  const parts = versionParts(version);

  if (site.version !== version) {
    throw new Error('Studio and site must have the same release version.');
  }

  for (const { previousVersion } of [studio, site]) {
    const previous = versionParts(previousVersion);
    const difference = parts
      .map((part, index) => part - previous[index])
      .find((part) => part !== 0);

    if (!difference || difference < 0) {
      throw new Error('A release must increase both application versions from its first parent.');
    }
  }

  // A changeset naming both applications produces identical notes. Include those once.
  const notes = [...new Set([studio, site].map(versionNotes).filter(Boolean))].join('\n\n');

  if (!notes) {
    throw new Error(`Missing release notes for ${version}.`);
  }

  return { version, tag: `v${version}`, notes };
};
