import { loadingDialog } from './loading.dialog.js';
import { openDialog } from './open-dialog.js';

type Loading = { readonly caption: string; readonly message: string };

/** Closing by hand aborts the work; closing on completion just dismisses it. */
export const showLoading = ({ caption, message }: Loading) => {
  const controller = new AbortController();
  const dialog = openDialog(loadingDialog, { caption, props: { message } });
  void dialog.then((answer) => {
    if (answer !== true) controller.abort();
  });

  return { signal: controller.signal, close: () => dialog.close(true) };
};
