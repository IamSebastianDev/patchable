import type { Color } from '../look/colors.js';

/**
 * What a patch cable can be made of, or `abstract`: a plain line, with no
 * pretence of being a thing. The first is the one a rack starts with.
 */
export const cableMaterials = ['plastic', 'rubber', 'braided', 'abstract'] as const;

export type CableMaterial = (typeof cableMaterials)[number];

/** How a cable looks. A rack has a default, and any cable may differ from it. */
export type CableLook = {
  readonly material: CableMaterial;
  readonly color: Color;
};

export const DEFAULT_CABLE_LOOK: CableLook = { material: 'plastic', color: 'rust' };
