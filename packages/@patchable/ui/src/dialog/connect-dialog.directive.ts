import { createDirective } from '@grainular/nord';

/**
 * Enhances a native `<dialog>`: shows it as a modal once it is in the page, and
 * dismisses on Escape or a click on the backdrop.
 */
export const connectDialog = (dismiss: () => void) =>
  createDirective<HTMLDialogElement>((dialog) => {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    // The content fills the dialog, so only the backdrop hits the dialog itself.
    const outside = ({ target }: Event) => {
      if (target === dialog) dismiss();
    };

    dialog.addEventListener('close', dismiss, { signal });
    dialog.addEventListener('click', outside, { signal });
    // A directive runs before the element is in the page, where it cannot be shown.
    queueMicrotask(() => {
      if (dialog.isConnected) dialog.showModal();
    });

    return () => lifetime.abort();
  });
