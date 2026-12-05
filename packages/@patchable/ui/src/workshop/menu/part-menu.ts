import type { Editor, PlaceOf } from '@patchable/editor';
import type { Menu } from '../../menu/menu.js';
import { pinned } from '../../layers/pinned.js';
import { pinPlaces } from '../../layers/pin-places.js';

type Options = {
  readonly editor: Editor;
  readonly placeOf: PlaceOf;
};

/** What can be done with what is chosen, which a right click has seen to. */
export const partMenu = ({ editor, placeOf }: Options): Pick<Menu, 'title' | 'groups'> => {
  const { chosen, model, canPaste, setLocked } = editor;
  const items = chosen();
  const loose = items.filter((item) => !item.locked());
  const stuck = loose.length === 0;
  // Automatic places go by what else there is, so locking has to pin them.
  const lock = () => {
    pinPlaces(model());
    setLocked(true);
  };
  const raise = pinned(editor, () => editor.restack('front'));
  const lower = pinned(editor, () => editor.restack('back'));
  const named = editor.chosenGroup()?.name();
  // Part of a group can leave it; a whole one is dissolved.
  const leaves = !named && editor.canUngroup();
  const grouping = [
    ...(editor.canGroup()
      ? [{ label: 'Group', keys: '⌘G', run: pinned(editor, editor.group) }]
      : []),
    ...(leaves ? [{ label: 'Remove from group', run: pinned(editor, editor.leaveGroup) }] : []),
    ...(editor.canUngroup()
      ? [{ label: 'Ungroup', keys: '⇧⌘G', run: pinned(editor, editor.ungroup) }]
      : []),
  ];

  return {
    title: named ?? (items.length === 1 ? items[0]!.id() : `${items.length} chosen`),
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
      grouping,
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
