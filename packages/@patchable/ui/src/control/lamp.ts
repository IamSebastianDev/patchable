import type { Grain } from '@grainular/grains';
import type { Color } from '@patchable/spec';

/** The light inside a part: how lit it is, and in what colour. */
export type Lamp = {
  readonly glow: Grain<number>;
  readonly color: Grain<Color | undefined>;
};
