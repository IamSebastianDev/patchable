import type { Grain } from '@grainular/grains';
import type { Cable, Fault, ModuleSpec, Plug } from '@patchable/spec';
import type { RackModule } from '../../panel/rack-module.js';

/** What a module being designed is tried against. Making it sound is the app's business. */
export type Bench = {
  /** The bench's own sources and listeners, drawn as the rail. */
  readonly rail: RackModule;
  /** The module as it runs, or none while stopped. */
  readonly module: Grain<RackModule | undefined>;
  readonly running: Grain<boolean>;
  readonly cables: Grain<readonly Cable[]>;
  readonly plug: (cable: Cable) => void;
  readonly unplug: (input: Plug) => void;
  /** Forgets the cables, for another module. */
  readonly clear: () => void;
  readonly start: (spec: ModuleSpec) => void;
  readonly stop: () => void;
  /** Gives the running module its code anew, which does not stop it. */
  readonly rewrite: (spec: ModuleSpec) => void;
  /** What is wrong with the code of the running module's nodes, by id. */
  readonly faults: Grain<Readonly<Record<string, Fault>>>;
  /** How many mA a module would draw in a rack. */
  readonly draw: (spec: ModuleSpec) => number;
};
