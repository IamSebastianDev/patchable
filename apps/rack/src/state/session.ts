import { combined, derived, grain } from '@grainular/grains';
import { toKept } from './to-kept.js';
import { rack } from './rack.js';
import { working } from './working.js';

/** Which patch the rack was opened from or saved as, and how it was then. */
export const session = grain({
  patch: working?.patch,
  saved: working?.saved ?? JSON.stringify(toKept(rack.patch())),
});

/** Whether the rack differs from what was last saved or opened. */
export const unsaved = derived(
  combined([rack.patch, session]),
  ([current, { saved }]) => JSON.stringify(toKept(current)) !== saved,
);
