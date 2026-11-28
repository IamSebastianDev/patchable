/** Reads a module written when `label` was called `title` as it was meant. */
export const upgradeSpec = (spec: unknown) => {
  if (typeof spec !== 'object' || !spec || !('title' in spec)) return spec;

  const { title, ...rest } = spec;
  return { ...rest, label: title };
};
