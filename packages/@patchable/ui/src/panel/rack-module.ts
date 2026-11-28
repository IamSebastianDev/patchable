import type { Grain, WritableGrain } from '@grainular/grains';
import type { ScopeFrame } from '@patchable/nodes';
import type { ModuleSpec, Place } from '@patchable/spec';

/** What the UI needs to know about a module in a rack. */
export type RackModule = {
  readonly id: string;
  readonly spec: ModuleSpec;
  /** Which row of the case it is in, and how far along. */
  readonly at: Grain<Place>;
  readonly values: Readonly<Record<string, WritableGrain<number>>>;
  /** How lit each LED is, from 0 to 1. */
  readonly levels: Readonly<Record<string, Grain<number>>>;
  /** What each screen has to draw. */
  readonly traces?: Readonly<Record<string, Grain<ScopeFrame | undefined>>>;
};
