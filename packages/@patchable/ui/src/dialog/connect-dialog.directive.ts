import { mounted } from '@grainular/nord';

/**
 * Enhances a native `<dialog>`: shows it as a modal once it is in the page, and
 * dismisses on Escape or a click on the backdrop.
 */
export const connectDialog = (dismiss: () => void) =>
  mounted<HTMLDialogElement>((dialog) => {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    // The content fills the dialog, so only the backdrop hits the dialog itself.
    const outside = ({ target }: Event) => {
      if (target === dialog) dismiss();
    };

    dialog.addEventListener('close', dismiss, { signal });
    dialog.addEventListener('click', outside, { signal });
    // Only in the page can it be shown, which is why all of this waits for that.
    dialog.showModal();

    return () => lifetime.abort();
  });
