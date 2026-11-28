import type { Grain } from '@grainular/grains';

/** The sounds there are, and what can be done with them. Keeping them is the app's. */
export type SoundFiles = {
  readonly sounds: Grain<readonly { readonly id: string; readonly name: string }[]>;
  readonly onRename: (id: string, name: string) => Promise<void>;
  readonly onDelete: (id: string) => Promise<void>;
  /** The patches that play a sound, by name. */
  readonly usedBy: (id: string) => readonly string[];
};
