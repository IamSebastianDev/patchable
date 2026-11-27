import type { Grain } from '@grainular/grains';

/** What a supply's panel shows, and what its switch does. */
export type PowerState = {
  readonly powered: Grain<boolean>;
  readonly tripped: Grain<boolean>;
  /** What is being drawn, in mA. */
  readonly load: Grain<number>;
  readonly onPower: () => void;
};
