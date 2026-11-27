import type { Grain } from '@grainular/grains';

/** What a meter shows. */
export type MeterReading = {
  /** How full it is, from 0 to 1. */
  readonly level: Grain<number>;
  /** Printed below it, which is empty for a plain signal. */
  readonly text: Grain<string>;
  readonly state: Grain<'ok' | 'over' | 'tripped'>;
};
