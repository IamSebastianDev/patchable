/** Two render blocks are enough to observe wiring, without measuring DSP features. */
export const offline = (channels = 1) => new OfflineAudioContext(channels, 256, 48_000);
