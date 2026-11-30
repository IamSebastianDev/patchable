import { editor } from '../state/editor.js';
import { resetting } from '../state/reset-data.js';

/** Has the browser ask before closing or reloading would lose changes. */
export const warnBeforeUnload = () =>
  window.addEventListener('beforeunload', (event) => {
    if (editor.unsaved() && !resetting()) event.preventDefault();
  });
