import { createDirective } from '@grainular/nord';

type Shortcuts = {
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly onSave: () => void;
  /** Takes away whatever is picked out. */
  readonly onDelete: () => void;
  readonly onFit: () => void;
};

/** Text being typed has keys of its own, and so has a jack with its cable. */
const claims = 'input, textarea, select, dialog, [data-jack]';

/**
 * Cmd or Ctrl with Z undoes, and redoes with Shift, and with S saves. Delete
 * takes away what is picked, and F fits the case into view.
 */
export const rackShortcuts = ({ onUndo, onRedo, onSave, onDelete, onFit }: Shortcuts) => {
  const withCommand: Readonly<Record<string, (event: KeyboardEvent) => void>> = {
    z: ({ shiftKey }) => (shiftKey ? onRedo : onUndo)(),
    s: onSave,
  };
  const alone: Readonly<Record<string, () => void>> = {
    delete: onDelete,
    backspace: onDelete,
    f: onFit,
  };

  const press = (event: KeyboardEvent) => {
    const { key, metaKey, ctrlKey, target } = event;
    if (target instanceof Element && target.closest(claims)) return;
    if (document.querySelector('dialog[open]')) return;

    const act = (metaKey || ctrlKey ? withCommand : alone)[key.toLowerCase()];
    if (!act) return;

    event.preventDefault();
    act(event);
  };

  return createDirective(() => {
    const lifetime = new AbortController();
    window.addEventListener('keydown', press, { signal: lifetime.signal });

    return () => lifetime.abort();
  });
};
