/** How much of its brightness an LED keeps from one frame to the next. */
const KEPT = 0.85;
/** Below this it is dark, rather than fading for ever. */
const DARK = 0.01;

/**
 * Up at once and down slowly, so that a pulse shorter than a frame is still seen.
 * A level below zero, as a bipolar LED has, fades towards it from there.
 */
export const fade = (previous: number, level: number) => {
  const kept = previous * KEPT;
  const next = Math.abs(level) >= Math.abs(kept) ? level : kept;

  return Math.abs(next) < DARK ? 0 : Math.min(1, Math.max(-1, next));
};
