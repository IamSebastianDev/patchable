import { openDialog } from '../dialog/open-dialog.js';
import { browserNoticeDialog } from './browser-notice.dialog.js';

/** Shows the notice, and settles once it has been closed, however that was. */
export const announceBrowser = () =>
  openDialog(browserNoticeDialog, { caption: 'Chrome recommended', props: {} });
