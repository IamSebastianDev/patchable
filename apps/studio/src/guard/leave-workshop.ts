import { navigate, pre } from '@grainular/router';
import { mayLeave } from '@patchable/ui';
import { editor } from '../state/editor.js';
import { saveModule } from '../state/save-module.js';

/** Set while going where the user has just agreed to go. */
let agreed = false;

/**
 * Stops a way out of the workshop while the module has unsaved changes, asks,
 * and goes on if that is what is wanted.
 */
export const leaveWorkshop = pre(({ path }) => {
  const here = new URL(navigation.currentEntry?.url ?? location.href).pathname;
  if (agreed || here !== '/workshop' || !editor.unsaved()) return true;

  void mayLeave({ editor, onSave: saveModule }).then((leave) => {
    if (!leave) return;

    agreed = true;
    navigate(path ?? '/');
    queueMicrotask(() => (agreed = false));
  });

  return false;
});
