import type {
  Cable,
  CaseSize,
  Color,
  MidiMapping,
  ModuleSpec,
  Place,
  CaseStyle,
  ScrewHead,
  Wiring,
} from '@patchable/spec';

/** One module in a rack, as plain data. */
export type PatchModule = {
  /** Its own in this rack: cables name it. */
  readonly id: string;
  readonly spec: ModuleSpec;
  /** Where the spec came from, for whoever keeps specs. */
  readonly source?: string;
  /** Where its knobs and sliders stand, where not at their defaults. */
  readonly values?: Readonly<Record<string, number>>;
  /** What was picked on its screens, by `display.item`. */
  readonly choices?: Readonly<Record<string, string>> | undefined;
  /** The MIDI controls its knobs follow, by knob id. */
  readonly mappings?: Readonly<Record<string, MidiMapping>> | undefined;
  /** Where in the case it sits; left out, wherever there is room. */
  readonly at?: Place | undefined;
};

/**
 * What is in a rack, as plain data: which modules and where, how they are cabled
 * and screwed in, and the case that holds them.
 */
export type RackPatch = {
  readonly modules: readonly PatchModule[];
  readonly cables: readonly Cable[];
  readonly screws?: ScrewHead;
  readonly caseStyle?: CaseStyle | undefined;
  readonly size?: CaseSize | undefined;
  /** The colour of a cable that does not name one. */
  readonly cableColor?: Color | undefined;
  /** How much is seen of a cable that does not say, up to 1; left out, all of it. */
  readonly cableOpacity?: number | undefined;
  /**
   * What is in each header of each supply; left out, as many as there are headers
   * for. A plain list is that of the first supply.
   */
  readonly wired?: Wiring | readonly string[] | undefined;
  /** Whether a module is plugged in as it comes, which it is unless it says. */
  readonly autowire?: boolean | undefined;
};
