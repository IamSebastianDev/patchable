import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  readonly context: BaseAudioContext;
};

/** How much of the signal is looked at: about a screen frame of it. */
const WINDOW = 1024;

/**
 * An analyser per LED and meter, which listens without passing anything on. Wires end on
 * `node`; `level` is how strong the signal is right now, as a peak.
 */
export const createLeds = ({ spec: { controls }, context }: Options) =>
  new Map(
    controls.flatMap((control) => {
      if (control.kind !== 'led' && control.kind !== 'meter') return [];

      const node = new AnalyserNode(context, { fftSize: WINDOW });
      const samples = new Float32Array(WINDOW);
      // A bipolar LED has to know which way the signal is furthest from zero.
      const signed = control.kind === 'led' && control.behaviour === 'bipolar';
      const level = () => {
        node.getFloatTimeDomainData(samples);
        const furthest = samples.reduce(
          (found, sample) => (Math.abs(sample) > Math.abs(found) ? sample : found),
          0,
        );

        return signed ? furthest : Math.abs(furthest);
      };

      return [[control.id, { node, level }] as const];
    }),
  );
