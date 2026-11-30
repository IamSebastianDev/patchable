import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  readonly context: BaseAudioContext;
};

/** How much of the signal is looked at: about a screen frame of it. */
const WINDOW = 1024;

/**
 * An analyser per LED and meter, which listens without passing anything on. Wires
 * end by way of `connect`; `level` is how strong the signal is right now, as a
 * peak.
 *
 * `darken` lets go of the signals, which then cost the audio thread nothing, and
 * takes them up again. An essential one never lets go.
 */
export const createLeds = ({ spec: { controls }, context }: Options) =>
  new Map(
    controls.flatMap((control) => {
      if (control.kind !== 'led' && control.kind !== 'meter') return [];

      const analyser = new AnalyserNode(context, { fftSize: WINDOW });
      // What is wired in, each once, to let go of and take up again.
      const feeds = new Set<AudioNode>();
      const samples = new Float32Array(WINDOW);
      // A bipolar LED has to know which way the signal is furthest from zero.
      const signed = control.kind === 'led' && control.behaviour === 'bipolar';
      let dark = false;

      const level = () => {
        if (dark) return 0;

        analyser.getFloatTimeDomainData(samples);
        const furthest = samples.reduce(
          (found, sample) => (Math.abs(sample) > Math.abs(found) ? sample : found),
          0,
        );

        return signed ? furthest : Math.abs(furthest);
      };
      const connect = (source: AudioNode) => {
        feeds.add(source);
        if (!dark) source.connect(analyser);
      };
      const darken = (on: boolean) => {
        if (control.essential || on === dark) return;

        dark = on;
        feeds.forEach((source) => (on ? source.disconnect(analyser) : source.connect(analyser)));
      };

      return [[control.id, { connect, level, darken }] as const];
    }),
  );
