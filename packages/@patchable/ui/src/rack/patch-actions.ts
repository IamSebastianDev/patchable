import { openDialog } from '../dialog/open-dialog.js';
import { unsavedDialog } from '../workshop/unsaved.dialog.js';
import { namePatchDialog } from './name-patch.dialog.js';
import { openPatchDialog } from './open-patch.dialog.js';
import { announce } from '../dialog/announce.js';
import type { PatchFiles } from './patch-files.js';

export type PatchActions = ReturnType<typeof patchActions>;

/** Binds the patch files once: what the rail and the sidebar do with them. */
export const patchActions = (files: PatchFiles) => {
  const { patches, current, unsaved, onSave, onOpen } = files;
  const named = () => patches().find(({ id }) => id === current());

  const saveAs = async () => {
    const name = await openDialog(namePatchDialog, {
      caption: 'Save patch',
      props: { suggestion: named()?.name ?? `Patch ${patches().length + 1}` },
    });
    if (name) await onSave({ name });
  };

  // Over the patch it is, or under a name that is asked for.
  const save = async () => {
    const patch = named();
    await (patch ? onSave(patch) : saveAs());
  };

  /** Whether the rack may be swapped for another. */
  const mayReplace = async () => {
    if (!unsaved()) return true;

    const answer = await openDialog(unsavedDialog, {
      caption: 'Unsaved changes',
      props: { what: 'rack', canSave: true },
    });
    if (answer !== 'save') return answer === 'leave';

    await save();
    return !unsaved();
  };

  /** Starts over with an empty rack, as opening one does. */
  const startNew = async () => {
    if (await mayReplace()) await onOpen(undefined);
  };

  const open = async () => {
    const chosen = await openDialog(openPatchDialog, {
      caption: 'Patches',
      props: files,
    });
    if (!chosen || !(await mayReplace())) return;
    try {
      await onOpen(chosen.id);
    } catch (error) {
      await announce({
        caption: 'Patch could not be opened',
        message: error instanceof Error ? error.message : 'Try opening the patch again.',
      });
    }
  };

  return { startNew, save, saveAs, open, mayReplace };
};
