import type { TracesView } from '../view/view.js';

/** What a probe on a jack makes of the signal there, right now. */
export type ProbeReading = {
  /** The signal as a screen draws it, brought within 1 and -1 by `reach`. */
  readonly trace: TracesView;
  /** The level the top of the screen stands for: 1, or more for a louder signal. */
  readonly reach: number;
} & (
  | {
      /** Faster than the eye follows: shown a few cycles at a time. */
      readonly kind: 'wave';
      readonly peak: number;
      /** Left out where the cycles are not all alike, as with noise. */
      readonly hertz?: number | undefined;
    }
  | {
      /** Slow enough to be watched go by. */
      readonly kind: 'level';
      readonly value: number;
    }
);
