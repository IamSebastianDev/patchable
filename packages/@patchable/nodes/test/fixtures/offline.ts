export const SAMPLE_RATE = 48_000;

/** A silent context that renders as fast as it can, for asserting on samples. */
export const offline = (seconds = 0.1) =>
  new OfflineAudioContext(1, Math.round(SAMPLE_RATE * seconds), SAMPLE_RATE);
