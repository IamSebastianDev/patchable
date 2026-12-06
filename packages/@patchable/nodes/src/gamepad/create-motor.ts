/**
 * A motor of a controller: it takes a signal and says how strong it is right now.
 * A motor only has a strength, so a wave is felt as its peak over the last twenty
 * milliseconds or so, which is long enough to span a deep note.
 */
export const createMotor = (context: BaseAudioContext) => {
  const tap = new AnalyserNode(context, { fftSize: 1024 });
  const samples = new Float32Array(tap.fftSize);

  const strength = () => {
    tap.getFloatTimeDomainData(samples);

    return Math.min(
      1,
      samples.reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0),
    );
  };

  return { tap, strength };
};
