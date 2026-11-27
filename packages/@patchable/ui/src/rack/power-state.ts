import type { Grain } from '@grainular/grains';

/** The power of a rack, which a supply's switch and meter show and work. */
export type PowerState = {
  readonly powered: Grain<boolean>;
  readonly tripped: Grain<boolean>;
  /** What is being drawn, in mA. */
  readonly load: Grain<number>;
  readonly onPower: () => void;
};
