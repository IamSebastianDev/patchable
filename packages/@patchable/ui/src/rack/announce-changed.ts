import { openDialog } from '../dialog/open-dialog.js';
import { changedDialog } from './changed.dialog.js';

/** Tells that modules in the rack are no longer as they were. */
export const announceChanged = (names: readonly string[]) =>
  openDialog(changedDialog, { caption: 'Modules changed', props: { names } });
