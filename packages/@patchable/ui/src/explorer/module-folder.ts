import type { Grain } from '@grainular/grains';

/** A folder of module files that whoever offers modules can read from. */
export type ModuleFolder = {
  /** What the linked folder is called, while there is one. */
  readonly name: Grain<string | undefined>;
  /** What there is to say about the last reading, if anything. */
  readonly note: Grain<string>;
  /** Names what would be missing a module if the folder were let go. */
  readonly usedBy: () => readonly string[];
  readonly onLink: () => void;
  readonly onRefresh: () => void;
  readonly onUnlink: () => void;
};
