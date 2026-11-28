/** How much of the signal is held: enough for a few cycles of a low note. */
const WINDOW = 8192;

/**
 * Listens to a jack without passing anything on. `read` gives the latest stretch
 * of the signal, oldest first; `dispose` stops listening.
 */
export const tapJack = (jack: AudioNode) => {
  const analyser = new AnalyserNode(jack.context, { fftSize: WINDOW });
  const samples = new Float32Array(WINDOW);
  jack.connect(analyser);

  return {
    read: () => {
      analyser.getFloatTimeDomainData(samples);

      return samples;
    },
    dispose: () => jack.disconnect(analyser),
  };
};
