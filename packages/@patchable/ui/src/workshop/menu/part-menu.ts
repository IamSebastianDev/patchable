import type { Editor, PlaceOf, Selection } from '@patchable/editor';
import type { Menu } from '../../menu/menu.js';
import { pinPlaces } from '../../layers/pin-places.js';

type Options = {
  readonly editor: Editor;
  readonly placeOf: PlaceOf;
};

/** What can be done with what is chosen, which a right click has seen to. */
export const partMenu = ({ editor, placeOf }: Options): Pick<Menu, 'title' | 'groups'> => {
  const { chosen, model, reorder, canPaste, setLocked } = editor;
  const items = chosen();
  const loose = items.filter((item) => !item.locked());
  const stuck = loose.length === 0;
  // Automatic places go by what else there is, so locking has to pin them.
  const lock = () => {
    pinPlaces(model());
    setLocked(true);
  };
  const listOf = (item: Selection): readonly Selection[] =>
    'ports' in item ? model().nodes() : model().controls();
  // As they are stacked, which one at a time past an end then keeps.
  const stacked = () => listOf(items[0]!).filter((item) => items.includes(item));
  const raise = () => stacked().forEach((item) => reorder(item, listOf(item).at(-1)!));
  const lower = () =>
    stacked()
      .toReversed()
      .forEach((item) => reorder(item, listOf(item)[0]!));

  return {
    title: items.length === 1 ? items[0]!.id() : `${items.length} chosen`,
    groups: [
      [
        { label: 'Cut', keys: '⌘X', run: () => editor.cut(placeOf), disabled: stuck },
        { label: 'Copy', keys: '⌘C', run: () => editor.copy(placeOf) },
        { label: 'Paste', keys: '⌘V', run: () => editor.paste(placeOf), disabled: !canPaste() },
        { label: 'Duplicate', keys: '⌘D', run: () => editor.duplicate(placeOf) },
      ],
      // A choice of both locked and loose offers both.
      [
        ...(stuck ? [] : [{ label: 'Lock', run: lock }]),
        ...(loose.length === items.length
          ? []
          : [{ label: 'Unlock', run: () => setLocked(false) }]),
      ],
      [
        { label: 'Bring to front', run: raise },
        { label: 'Send to back', run: lower },
      ],
      [
        {
          label: 'Delete',
          keys: '⌫',
          danger: true,
          run: editor.removeSelected,
          disabled: stuck,
        },
      ],
    ],
  };
};
