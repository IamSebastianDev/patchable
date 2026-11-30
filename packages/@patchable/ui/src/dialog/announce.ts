import { noticeDialog } from './notice.dialog.js';
import { openDialog } from './open-dialog.js';

type Notice = { readonly caption: string; readonly message: string };

/** Says something, and settles once it has been closed, however that was. */
export const announce = ({ caption, message }: Notice) =>
  openDialog(noticeDialog, { caption, props: { message } });
