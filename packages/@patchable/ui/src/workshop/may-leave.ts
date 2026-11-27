import { openDialog } from '../dialog/open-dialog.js';
import { unsavedDialog } from './unsaved.dialog.js';
import type { WorkshopProps } from './workshop-props.js';

/**
 * Whether the module being edited may be left: at once if nothing would be
 * lost, and otherwise as the user answers.
 */
export const mayLeave = async ({ editor, onSave }: Pick<WorkshopProps, 'editor' | 'onSave'>) => {
  if (!editor.unsaved()) return true;

  const canSave = !editor.issues().some(({ severity }) => severity === 'error');
  const answer = await openDialog(unsavedDialog, {
    caption: 'Unsaved changes',
    props: { what: 'module', canSave },
  });
  if (answer !== 'save') return answer === 'leave';

  await onSave();
  return !editor.unsaved();
};
