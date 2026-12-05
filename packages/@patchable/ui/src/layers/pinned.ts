import type { Editor } from '@patchable/editor';
import { pinPlaces } from './pin-places.js';

/** Runs something that restacks, with everything first held where it is. */
export const pinned = (editor: Editor, restack: () => void) => () => {
  pinPlaces(editor.model());
  restack();
};
