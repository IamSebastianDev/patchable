import type { Grain } from '@grainular/grains';
import type { ModulePreset } from '@patchable/spec';

/** A personal library supplied by the app, independent of module files and patches. */
export type ModulePresets = {
  readonly presets: Grain<readonly ModulePreset[]>;
  readonly save: (preset: Omit<ModulePreset, 'id'>) => Promise<void>;
  readonly rename: (id: string, name: string) => Promise<void>;
  readonly remove: (id: string) => Promise<void>;
};
