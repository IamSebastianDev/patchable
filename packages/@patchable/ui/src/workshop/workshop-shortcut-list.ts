import type { Shortcut } from '../shared/shortcut-legend.component.js';

export const workshopShortcutList: readonly Shortcut[] = [
  ['Shift or ⌘ click', 'choose several'],
  ['Drag', 'choose what it touches'],
  ['Space drag', 'move the canvas'],
  ['Double click', 'a part’s properties'],
  ['Arrows', 'nudge, by 10 with Shift'],
  ['Alt drag', 'move without snapping'],
  ['Delete', 'remove what is chosen'],
  ['⌘C  ⌘X  ⌘V', 'copy, cut, paste'],
  ['⌘D  ⌘A', 'duplicate, choose all'],
  ['⌘G  ⇧⌘G', 'group, ungroup'],
  ['Right click', 'what can be done'],
  ['Esc', 'let go'],
  ['Scroll', 'move, zoom with ⌘'],
  ['⌘Z  ⇧⌘Z', 'undo, redo'],
  ['⌘S', 'save the module'],
  ['M', 'mute'],
  ['?', 'hide this'],
];
