import { createDirective } from '@grainular/nord';
import { pinned } from '../layers/pinned.js';
import { layoutModel } from '../layout/layout-model.js';
import { placeOf } from '../layout/place-of.js';
import type { WorkshopProps } from './workshop-props.js';

/** Text being typed has an undo of its own, and a dialog is a place apart. */
const claims = 'input, textarea, dialog';

/** A key left to a field or dialog, or to the browser where there is nothing to do. */
const unclaimed =
  (can: () => boolean, run: (event: KeyboardEvent) => void) => (event: KeyboardEvent) => {
    const { target } = event;
    if ((target instanceof Element && target.closest(claims)) || !can()) return false;

    run(event);
    return true;
  };

const always = () => true;

/**
 * Cmd or Ctrl with Z undoes, and redoes with Shift, wherever the focus is; with
 * S it saves, taking along what is still being typed. C, X, V and D copy, cut,
 * paste and duplicate what is chosen, A chooses all, and G groups it, or ungroups
 * with Shift.
 */
export const shortcuts = ({ editor, onSave }: WorkshopProps) => {
  const { undo, redo, chosen, canPaste, selectAll } = editor;
  const save = () => {
    // Leaving a field is what takes its value.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    void onSave();
  };

  const places = () => placeOf(layoutModel(editor.model()));
  const picked = () => chosen().length > 0;
  // Text that is marked is what copying then means.
  const unmarked = () => picked() && !window.getSelection()?.toString();

  const keys: Readonly<Record<string, (event: KeyboardEvent) => boolean>> = {
    z: unclaimed(always, ({ shiftKey }) => (shiftKey ? redo : undo)()),
    c: unclaimed(unmarked, () => editor.copy(places())),
    x: unclaimed(unmarked, () => editor.cut(places())),
    v: unclaimed(canPaste, () => editor.paste(places())),
    d: unclaimed(picked, () => editor.duplicate(places())),
    a: unclaimed(always, selectAll),
    g: unclaimed(always, ({ shiftKey }) =>
      pinned(editor, shiftKey ? editor.ungroup : editor.group)(),
    ),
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
