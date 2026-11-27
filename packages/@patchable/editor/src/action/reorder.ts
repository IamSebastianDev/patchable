/**
 * The list with one item moved to where another is. Moving down lands after it,
 * moving up before it, as rows do when dragged.
 */
export const reorder = <T>(list: readonly T[], item: T, target: T) => {
  const at = list.indexOf(target);
  if (item === target || at < 0 || !list.includes(item)) return [...list];

  const rest = list.filter((other) => other !== item);

  return [...rest.slice(0, at), item, ...rest.slice(at)];
};
