import type { Cable, CaseSize, Color, ModuleSpec, Place, ScrewHead, Supply } from '@patchable/spec';

/** One module in a rack, as plain data. */
export type PatchModule = {
  /** Its own in this rack: cables name it. */
  readonly id: string;
  readonly spec: ModuleSpec;
  /** Where the spec came from, for whoever keeps specs. */
  readonly source?: string;
  /** Where its knobs and sliders stand, where not at their defaults. */
  readonly values?: Readonly<Record<string, number>>;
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
  readonly size?: CaseSize | undefined;
  /** The colour of a cable that does not name one. */
  readonly cableColor?: Color | undefined;
  /** The power supply, if there is one. */
  readonly supply?: Supply | undefined;
  /** The modules plugged into it; left out, as many as it has headers for. */
  readonly wired?: readonly string[] | undefined;
};
