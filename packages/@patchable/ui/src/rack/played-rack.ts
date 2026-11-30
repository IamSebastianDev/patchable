import type { Grain } from '@grainular/grains';
import type {
  Cable,
  CaseSize,
  CaseStyle,
  Color,
  Plug,
  ProbeReading,
  ScrewHead,
  SupplyPower,
  Wiring,
} from '@patchable/spec';
import type { RackModule } from '../panel/rack-module.js';

/**
 * What it takes to show a rack and to play it. It is passed on whole, under the
 * names the rack itself uses, so whoever has one hands it over as it is. Parts
 * further in say which of it they need.
 */
export type PlayedRack = {
  readonly modules: Grain<readonly RackModule[]>;
  readonly cables: Grain<readonly Cable[]>;
  readonly size: Grain<CaseSize>;
  readonly screws: Grain<ScrewHead>;
  readonly caseStyle: Grain<CaseStyle>;
  readonly cableColor: Grain<Color>;
  /** How much is seen of a cable that does not say. */
  readonly cableOpacity: Grain<number>;
  /** How each supply stands, by its id. */
  readonly power: Grain<Readonly<Record<string, SupplyPower>>>;
  /** What is in each header of each supply. */
  readonly wired: Grain<Wiring>;
  readonly plug: (cable: Cable) => void;
  readonly unplug: (input: Plug) => void;
  /** Listens in on a jack, or on none. */
  readonly probe: (plug?: Plug) => void;
  /** What is heard there, while anything is. */
  readonly reading: Grain<ProbeReading | undefined>;
  /** The switch of one supply. */
  readonly togglePower: (supply: string) => void;
};
