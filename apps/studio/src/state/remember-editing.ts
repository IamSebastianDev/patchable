import { editor } from './editor.js';
import { preferences } from './preferences.js';

/** Notes which library module is open, for next time. */
export const rememberEditing = () =>
  editor.saved.subscribe(({ id }) => preferences.editing.set(id));
