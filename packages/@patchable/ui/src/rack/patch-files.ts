import type { Grain, WritableGrain } from '@grainular/grains';
import type { KeptRack } from '@patchable/spec';
import type { PatchModule } from './patch-module.js';

/** A patch that is saved by name. */
export type SavedPatch = {
  readonly id: string;
  readonly name: string;
  readonly community?: boolean | undefined;
  readonly favorite?: boolean | undefined;
  readonly description?: string | undefined;
  readonly creator?: string | undefined;
  readonly tags?: readonly string[] | undefined;
  readonly updatedAt?: number | undefined;
  readonly rack?: KeptRack | undefined;
  readonly modules?: readonly PatchModule[] | undefined;
  /** One that is always there, and cannot be renamed or deleted. */
  readonly fixed?: boolean | undefined;
};

/** The saved patches, and what can be done with them. Keeping them is the app's. */
export type PatchFiles = {
  readonly patches: Grain<readonly SavedPatch[]>;
  /** What the patch in the rack is called. */
  readonly title: Grain<string>;
  /** The patch the rack was opened from or saved as, if any. */
  readonly current: Grain<string | undefined>;
  readonly unsaved: Grain<boolean>;
  /** Writes the rack: over the patch with that id, or as a new one. */
  readonly onSave: (patch: { readonly id?: string; readonly name: string }) => Promise<void>;
  readonly onRename: (id: string, name: string) => Promise<void>;
  readonly onDelete: (id: string) => Promise<void>;
  /** Puts a saved patch in the rack, or an empty one for none. */
  readonly onOpen: (id: string | undefined) => void | Promise<void>;
  readonly onFavorite?: (id: string) => Promise<void>;
  /** Refreshes the published catalog when the browser is opened. */
  readonly onBrowse?: () => Promise<void>;
  readonly onDownloadModule?: (address: string) => Promise<void>;
  readonly listening?: Grain<string | undefined>;
  readonly onListen?: (id: string) => Promise<void>;
  readonly onStopListening?: () => void;
  /** What that file would hold, as things stand. */
  readonly text: Grain<string>;
  /** The rack as a file to keep. */
  readonly onExport: () => { readonly name: string; readonly text: string };
  /** Puts the patch in a file into the rack; answers why not, if it cannot. */
  readonly onImport: (text: string) => Promise<string | undefined>;
  /** The rack as a link, and how many sounds it had to leave out. */
  readonly onLink?: () => Promise<{ readonly url: string; readonly left: number }>;
  /** A patch that has arrived from elsewhere, for the rack to take. */
  readonly incoming?: WritableGrain<string | undefined>;
};
