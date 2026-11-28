import type { ProbeReading, TracesView } from '@patchable/spec';
import { createStrip } from './create-strip.js';
import { readWave } from './read-wave.js';

/** As many columns as the small screen has any use for. */
const COLUMNS = 128;

type Columns = readonly (readonly [number, number])[];

/** The lowest and highest of each column of a stretch of samples. */
const columnsOf = (samples: Float32Array): Columns => {
  const points = Math.min(COLUMNS, samples.length);

  return Array.from({ length: points }, (_, column) => {
    const part = samples.subarray(
      Math.floor((column * samples.length) / points),
      Math.floor(((column + 1) * samples.length) / points),
    );

    return [Math.min(...part), Math.max(...part)] as const;
  });
};

/** Columns drawn so that the furthest of them just fits, or 1 does. */
const drawn = (columns: Columns, points: number) => {
  const furthest = Math.max(1, ...columns.flat().map(Math.abs));
  const reach = Math.ceil(furthest - 0.001);
  const trace: TracesView = {
    kind: 'traces',
    points,
    filled: columns.length,
    a: Float32Array.from(columns.flat(), (level) => level / reach),
    b: undefined,
  };

  return { trace, reach };
};

/**
 * Makes readings of a jack from one look after another: a wave where the signal
 * is fast, and otherwise how it has moved over the last few seconds.
 */
export const createLook = (context: Pick<BaseAudioContext, 'sampleRate' | 'currentTime'>) => {
  const { sampleRate } = context;
  const strip = createStrip(sampleRate);
  let last: number | undefined;

  return (samples: Float32Array): ProbeReading => {
    // Only what has come since the last look is new to the strip.
    const now = context.currentTime;
    const since = Math.round((now - (last ?? now)) * sampleRate);
    last = now;
    const { points, columns } = strip(
      samples.subarray(samples.length - Math.min(since, samples.length)),
    );

    const wave = readWave(samples, sampleRate);
    if (wave) {
      const { shown, peak, hertz } = wave;
      const looked = columnsOf(shown);

      return { kind: 'wave', peak, hertz, ...drawn(looked, looked.length) };
    }

    return { kind: 'level', value: samples.at(-1)!, ...drawn(columns, points) };
  };
};
