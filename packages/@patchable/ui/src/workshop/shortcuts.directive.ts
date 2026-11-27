import { createDirective } from '@grainular/nord';
import type { WorkshopProps } from './workshop-props.js';

/** Text being typed has an undo of its own, and a dialog is a place apart. */
const claims = 'input, textarea, dialog';

/**
 * Cmd or Ctrl with Z undoes, and redoes with Shift, wherever the focus is; with
 * S it saves, taking along what is still being typed.
 */
export const shortcuts = ({ editor: { undo, redo }, onSave }: WorkshopProps) => {
  const save = () => {
    // Leaving a field is what takes its value.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    void onSave();
  };

  const history = ({ shiftKey, target }: KeyboardEvent) => {
    if (target instanceof Element && target.closest(claims)) return false;

    (shiftKey ? redo : undo)();
    return true;
  };

  const keys: Readonly<Record<string, (event: KeyboardEvent) => boolean>> = {
    z: history,
    s: () => {
      save();
      return true;
    },
  };

  const press = (event: KeyboardEvent) => {
    const { key, metaKey, ctrlKey } = event;
    if (!(metaKey || ctrlKey)) return;

    if (keys[key.toLowerCase()]?.(event)) event.preventDefault();
  };

  return createDirective(() => {
    const lifetime = new AbortController();
    window.addEventListener('keydown', press, { signal: lifetime.signal });

    return () => lifetime.abort();
  });
};
