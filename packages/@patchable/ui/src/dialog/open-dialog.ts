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

    // Nørd tears down what leaves the page, which it learns of a moment later;
    // only then is its observer let go.
    host.querySelector('dialog')?.close();
    host.replaceChildren();
    queueMicrotask(() => {
      unmount();
      host.remove();
    });
  };

  const unmount = mount(() => dialog({ props, caption, close }), { to: host });

  return Object.assign(promise, { close });
};
