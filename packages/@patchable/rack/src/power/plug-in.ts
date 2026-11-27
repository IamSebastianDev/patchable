import { supplies, type SupplySize } from '@patchable/spec';

type Options = {
  /** The modules there are, by id. */
  readonly ids: readonly string[];
  /** Those plugged in already, which keep their headers first. */
  readonly wired: readonly string[];
  readonly size: SupplySize;
};

/** Plugs in as many modules as the supply has headers for. */
export const plugIn = ({ ids, wired, size }: Options) => {
  const kept = wired.filter((id) => ids.includes(id));
  const rest = ids.filter((id) => !kept.includes(id));

  return [...kept, ...rest].slice(0, supplies[size].headers);
};
