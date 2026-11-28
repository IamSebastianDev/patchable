import { combined, derived, grain } from '@grainular/grains';
import { toKept } from './to-kept.js';
import { rack } from './rack.js';
import { working } from './working.js';

type Session = {
  /** Which saved patch the rack is. */
  readonly patch?: string | undefined;
  /** Which built-in it was opened from, while it is no saved patch. */
  readonly from?: string | undefined;
  /** The rack as it was last saved or opened. */
  readonly saved: string;
};

/** Which patch the rack was opened from or saved as, and how it was then. */
export const session = grain<Session>({
  patch: working?.patch,
  // A first visit starts with the intro.
  from: working ? working.from : 'intro',
  saved: working?.saved ?? JSON.stringify(toKept(rack.patch())),
});

/** Whether the rack differs from what was last saved or opened. */
export const unsaved = derived(
  combined([rack.patch, session]),
  ([current, { saved }]) => JSON.stringify(toKept(current)) !== saved,
);
