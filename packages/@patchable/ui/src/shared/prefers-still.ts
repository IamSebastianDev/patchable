/**
 * Whether motion is to be left out, as the system or performance mode asks. For
 * what moves by script, which no stylesheet can stop.
 */
export const prefersStill = () =>
  document.documentElement.dataset['performance'] === 'true' ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
