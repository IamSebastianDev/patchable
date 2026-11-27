/** The first of `prefix1`, `prefix2`, … that nothing in the list uses yet. */
export const freeId = (taken: readonly { readonly id: () => string }[], prefix: string) => {
  const ids = new Set(taken.map(({ id }) => id()));
  const candidates = Array.from({ length: taken.length + 1 }, (_, i) => `${prefix}${i + 1}`);

  return candidates.find((id) => !ids.has(id))!;
};
