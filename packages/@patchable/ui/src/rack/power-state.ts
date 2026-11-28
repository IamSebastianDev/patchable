import { derived, type Grain } from '@grainular/grains';
import type { SupplyPower } from '@patchable/spec';

/** The power of one supply, which its switch and meter show and work. */
export type PowerState = {
  readonly powered: Grain<boolean>;
  readonly tripped: Grain<boolean>;
  /** What is being drawn from it, in mA. */
  readonly load: Grain<number>;
  readonly onPower: () => void;
};

type Options = {
  readonly supply: string;
  /** How each supply stands, by its id. */
  readonly power: Grain<Readonly<Record<string, SupplyPower>>>;
  readonly onPower: (supply: string) => void;
};

/** One supply's own power, picked out of that of them all. */
export const powerOf = ({ supply, power, onPower }: Options): PowerState => ({
  powered: derived(power, (all) => all[supply]?.powered ?? false),
  tripped: derived(power, (all) => all[supply]?.tripped ?? false),
  load: derived(power, (all) => all[supply]?.load ?? 0),
  onPower: () => onPower(supply),
});
