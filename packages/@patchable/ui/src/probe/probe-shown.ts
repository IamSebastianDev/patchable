import type { Grain } from '@grainular/grains';
import type { ProbeReading } from '@patchable/spec';

/** What a panel's jacks need to show a probe. */
export type ProbeShown = {
  /** The jack it is on, as `module.jack`. */
  readonly jack: Grain<string>;
  readonly reading: Grain<ProbeReading | undefined>;
};
