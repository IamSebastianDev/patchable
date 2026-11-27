import { createDirective } from '@grainular/nord';
import type { Editor } from '@patchable/editor';

/** Text being typed has an undo of its own, and a dialog is a place apart. */
const claims = 'input, textarea, dialog';

/** Cmd or Ctrl with Z undoes, and redoes with Shift, wherever the focus is. */
export const shortcuts = ({ undo, redo }: Editor) => {
  const press = (event: KeyboardEvent) => {
    const { key, metaKey, ctrlKey, shiftKey, target } = event;
    if (key.toLowerCase() !== 'z' || !(metaKey || ctrlKey)) return;
    if (target instanceof Element && target.closest(claims)) return;

    event.preventDefault();
    (shiftKey ? redo : undo)();
  };

  return createDirective(() => {
    const lifetime = new AbortController();
    window.addEventListener('keydown', press, { signal: lifetime.signal });

    return () => lifetime.abort();
  });
};
