import type { Grain, WritableGrain } from '@grainular/grains';
import type { MidiMapping, ModuleSpec, Place, View } from '@patchable/spec';

/** What the UI needs to know about a module in a rack. */
export type RackModule = {
  readonly id: string;
  readonly spec: ModuleSpec;
  /** Which row of the case it is in, and how far along. */
  readonly at: Grain<Place>;
  readonly values: Readonly<Record<string, WritableGrain<number>>>;
  /** How lit each LED is, from 0 to 1. */
  readonly levels: Readonly<Record<string, Grain<number>>>;
  /** What was picked on its screens, by `display.item`. */
  readonly choices?: WritableGrain<Readonly<Record<string, string>>>;
  /** The MIDI controls its knobs follow, by knob id. */
  readonly mappings?: Grain<Readonly<Record<string, MidiMapping>>>;
  /** Takes a file offered on a screen. */
  readonly offer?: (display: string, item: string, file: File) => Promise<void>;
  /** What each display is given by a node. */
  readonly views?: Readonly<Record<string, Grain<View | undefined>>>;
};
