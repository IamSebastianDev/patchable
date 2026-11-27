import type { Cable, CableLook } from '@patchable/spec';

/** How a cable looks: its own where it says, the usual where it does not. */
export const lookOf = ({ look }: Cable, usual: CableLook): CableLook => ({
  material: look?.material ?? usual.material,
  color: look?.color ?? usual.color,
});
