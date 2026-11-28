import type { Grain } from '@grainular/grains';
import type { Color } from '@patchable/spec';
import type { Point } from '../layout/point.js';

/** One LED behind a stencil: a pool of light, and how lit it is. */
export type BackLight = {
  readonly at: Grain<Point>;
  /** The size of the LED, which the pool grows with. */
  readonly size: Grain<number | undefined>;
  readonly color: Grain<Color | undefined>;
  readonly negative: Grain<Color | undefined>;
  readonly glow: Grain<number>;
};

/** What shines through a piece of printing. */
export type Stencil = {
  /** The mask that cuts the light to the printed shape, over the whole panel. */
  readonly mask: Grain<string>;
  readonly lights: Grain<BackLight[]>;
};
