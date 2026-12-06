import { mount } from '@grainular/nord';
import type { createDialog } from './create-dialog.js';

type Dialog<T, R> = ReturnType<typeof createDialog<T, R>>;

type DialogInit<T> = {
  readonly props: T;
  readonly caption: string;
};

/**
 * Opens a dialog and resolves with its answer. It lives in a host of its own at
 * the end of the page, for exactly as long as it is open.
 */
export const openDialog = <T, R>(dialog: Dialog<T, R>, { props, caption }: DialogInit<T>) => {
  const { promise, resolve } = Promise.withResolvers<R | null>();
  const host = document.body.appendChild(document.createElement('div'));
  let settled = false;

  const close = (value: R | null) => {
    if (settled) return;
    settled = true;
    resolve(value);

    // Closing hands the focus back to where it came from. Taking the host out
    // of the page then disconnects the whole dialog, and unmounting sweeps the
    // cleanups of everything that is no longer connected.
    host.querySelector('dialog')?.close();
    host.remove();
    unmount();
  };

  const unmount = mount(() => dialog({ props, caption, close }), { to: host });

  return Object.assign(promise, { close });
};
