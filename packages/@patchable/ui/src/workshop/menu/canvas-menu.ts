import type { Editor, PlaceOf } from '@patchable/editor';
import type { Point } from '../../layout/point.js';
import type { Menu, MenuItem } from '../../menu/menu.js';
import type { Bench } from '../bench/bench.js';
import { isBroken, toggleRun } from '../bench/toggle-run.js';

type Options = {
  readonly editor: Editor;
  readonly bench: Bench | undefined;
  readonly placeOf: PlaceOf;
  /** The spot that was clicked, on the panel or the board. */
  readonly at: Point;
};

const runItem = (editor: Editor, bench: Bench): MenuItem => ({
  label: bench.running() ? 'Stop' : 'Run',
  run: () => toggleRun(editor, bench),
  disabled: !bench.running() && isBroken(editor.issues()),
});

/** What can be done where there is nothing. */
export const canvasMenu = (options: Options): Pick<Menu, 'title' | 'groups'> => {
  const { editor, bench, placeOf, at } = options;
  const { side, grid, canPaste, canUndo, canRedo } = editor;
  const front = side() === 'front';
  const gridItem = {
    label: grid.shown() ? 'Hide grid' : 'Show grid',
    run: () => grid.shown.update((shown) => !shown),
  };

  return {
    title: front ? 'Front' : 'Board',
    groups: [
      [
        {
          label: 'Paste here',
          keys: '⌘V',
          run: () => editor.paste(placeOf, at),
          disabled: !canPaste(),
        },
        { label: 'Select all', keys: '⌘A', run: editor.selectAll },
      ],
      [
        { label: 'Undo', keys: '⌘Z', run: editor.undo, disabled: !canUndo() },
        { label: 'Redo', keys: '⇧⌘Z', run: editor.redo, disabled: !canRedo() },
      ],
      [
        { label: front ? 'Show the board' : 'Show the front', run: editor.flip },
        // The grid is a help on the front only.
        ...(front ? [gridItem] : []),
        ...(bench ? [runItem(editor, bench)] : []),
      ],
    ],
  };
};
