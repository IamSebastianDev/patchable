export const SAMPLE_RATE = 48_000;

/** One second of silent, faster than real time rendering. */
export const offline = () => new OfflineAudioContext(1, SAMPLE_RATE, SAMPLE_RATE);
