import { createDirective } from '@grainular/nord';

type Shortcuts = {
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly onSave: () => void;
  /** Takes away whatever is picked out. */
  readonly onDelete: () => void;
  readonly onFit: () => void;
  /** Switches the whole rack on or off. */
  readonly onPlay: () => void;
};

/** Text being typed has keys of its own, and so has a jack with its cable. */
const claims = 'input, textarea, select, dialog, [data-jack]';

/**
 * Space is for the rack wherever it is pressed, a button just clicked included,
 * but for where it is typed, or picks from a list or menu. A file field is such
 * a button: after an import it still has the focus, and Space is to play what
 * came in rather than ask for another file.
 */
const spaceClaims =
  'input:not([type=checkbox], [type=radio], [type=range], [type=file]), textarea, select, dialog, [popover]';

/**
 * Cmd or Ctrl with Z undoes, and redoes with Shift, and with S saves. Delete
 * takes away what is picked, F fits the case into view, and Space switches the
 * rack on or off.
 */
export const rackShortcuts = (shortcuts: Shortcuts) => {
  const { onUndo, onRedo, onSave, onDelete, onFit, onPlay } = shortcuts;
  const withCommand: Readonly<Record<string, (event: KeyboardEvent) => void>> = {
    z: ({ shiftKey }) => (shiftKey ? onRedo : onUndo)(),
    s: onSave,
  };
  const alone: Readonly<Record<string, (event: KeyboardEvent) => void>> = {
    delete: onDelete,
    backspace: onDelete,
    f: onFit,
    // Held down, it is still one press.
    ' ': ({ repeat }: KeyboardEvent) => {
      if (!repeat) onPlay();
    },
  };

  const press = (event: KeyboardEvent) => {
    const { key, metaKey, ctrlKey, target } = event;
    const claimed = key === ' ' ? spaceClaims : claims;
    if (target instanceof Element && target.closest(claimed)) return;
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
