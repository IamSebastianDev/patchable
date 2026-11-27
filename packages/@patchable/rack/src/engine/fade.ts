/** How much of its brightness an LED keeps from one frame to the next. */
const KEPT = 0.85;
/** Below this it is dark, rather than fading for ever. */
const DARK = 0.01;

/**
 * Up at once and down slowly, so that a pulse shorter than a frame is still seen.
 */
export const fade = (previous: number, level: number) => {
  const next = Math.min(1, Math.max(level, previous * KEPT));

  return next < DARK ? 0 : next;
};
