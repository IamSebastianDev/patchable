import type { Grain } from '@grainular/grains';
import type { Editor } from '@patchable/editor';
import type { Bench } from './bench/bench.js';
import type { SavedModule } from './saved-module.js';

/** What the workshop works with. Where modules are kept is the app's business. */
export type WorkshopProps = {
  readonly editor: Editor;
  /** To try the module out on. Without one it can only be designed. */
  readonly bench?: Bench | undefined;
  /** The modules saved so far, to open again. */
  readonly library: Grain<readonly SavedModule[]>;
  /** Keeps the module being edited. */
  readonly onSave: () => Promise<void>;
  readonly onDeleteModule: (id: string) => Promise<void>;
  /** What else holds on to a saved module: patches, or the rack as it is. */
  readonly usedBy: (id: string) => readonly string[];
  /** Whether the module in a file may be taken in; without it, any is. */
  readonly mayImport?: (text: string) => Promise<boolean>;
};
