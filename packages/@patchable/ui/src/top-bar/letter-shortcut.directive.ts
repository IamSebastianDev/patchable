import { createDirective } from '@grainular/nord';

/** Where a letter is typed, or picks from a list or menu. */
const claims =
  'input:not([type=checkbox], [type=radio], [type=range]), textarea, select, dialog, [popover]';

/**
 * A letter pressed anywhere acts, but for where it is typed. With Cmd or Ctrl it
 * is the browser's or the system's.
 */
export const letterShortcut = (letter: string, act: () => void) => {
  const press = ({ key, metaKey, ctrlKey, altKey, repeat, target }: KeyboardEvent) => {
    if (key.toLowerCase() !== letter || metaKey || ctrlKey || altKey || repeat) return;
    if (target instanceof Element && target.closest(claims)) return;
    if (document.querySelector('dialog[open]')) return;

    act();
  };

  return createDirective(() => {
    const lifetime = new AbortController();
    window.addEventListener('keydown', press, { signal: lifetime.signal });

    return () => lifetime.abort();
  });
};
