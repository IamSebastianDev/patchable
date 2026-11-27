import type { Point } from '../../layout/point.js';
import { controlSizes } from '../../layout/control-sizes.js';

/** What grows from its middle in both directions, as a dial or a square does. */
const square = {
  /** Where the grip sits, from the middle. */
  corner: (side: number): Point => ({ x: side / 2, y: side / 2 }),
  // The corner moves half as far as it grows, and either direction counts.
  growth: ({ x, y }: Point) => x + y,
};

/** What only grows longer. */
const upright = {
  corner: (side: number): Point => ({ x: 11, y: side / 2 }),
  growth: ({ y }: Point) => y * 2,
};

/**
 * What can be resized: how large each is when it does not say, how small it can be
 * dragged before it could not be found or used again, and how it grows.
 */
export const sizeLimits = {
  knob: { ...square, fallback: controlSizes.knob, smallest: 20 },
  slider: { ...upright, fallback: controlSizes.slider, smallest: 24 },
  led: { ...square, fallback: controlSizes.led, smallest: 4 },
  decal: { ...square, fallback: controlSizes.decal, smallest: 8 },
  image: { ...square, fallback: controlSizes.image, smallest: 8 },
};
