import { DECAL_SIZE } from '../../decal/decal-size.js';
import { IMAGE_SIZE } from '../../decal/image-size.js';
import { KNOB_SIZE } from '../../knob/knob-size.js';

/**
 * What can be resized: how large each is when it does not say, and how small it
 * can be dragged before it could not be found or used again.
 */
export const sizeLimits = {
  knob: { fallback: KNOB_SIZE, smallest: 20 },
  slider: { fallback: KNOB_SIZE, smallest: 20 },
  decal: { fallback: DECAL_SIZE, smallest: 8 },
  image: { fallback: IMAGE_SIZE, smallest: 8 },
};
