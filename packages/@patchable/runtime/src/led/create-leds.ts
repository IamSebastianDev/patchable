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
      const level = () => {
        node.getFloatTimeDomainData(samples);

        return samples.reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0);
      };

      return [[control.id, { node, level }] as const];
    }),
  );
