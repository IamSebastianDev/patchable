export const SAMPLE_RATE = 48_000;

/** A second of silent stereo rendering. */
export const offline = () => new OfflineAudioContext(2, SAMPLE_RATE, SAMPLE_RATE);
