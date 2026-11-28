import { editor } from './editor.js';
import { prefer } from './preferences.js';

/** Notes which library module is open, for next time. */
export const rememberEditing = () => editor.saved.subscribe(({ id }) => prefer({ editing: id }));
