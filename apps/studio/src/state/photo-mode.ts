import { grain, readonly } from '@grainular/grains';

const active = grain(false);

/** A temporary view of the rack with its surrounding interface hidden. */
export const photoMode = {
  active: readonly(active),
  toggle: () => active.update((shown) => !shown),
};
