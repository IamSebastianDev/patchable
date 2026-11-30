import { openDialog } from '../dialog/open-dialog.js';
import { approveCodeDialog } from './approve-code.dialog.js';

/** A module that brings code, and the code it brings. */
export type BroughtCode = {
  readonly name: string;
  readonly code: readonly string[];
};

/** Whether the code may run: only a clear yes counts, and closing is none. */
export const approveCode = async (modules: readonly BroughtCode[]) =>
  Boolean(
    await openDialog(approveCodeDialog, {
      caption: 'Run this code?',
      props: { modules },
    }),
  );
