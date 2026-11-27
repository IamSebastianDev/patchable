import { editor } from './editor.js';
import { library } from './library.js';

/**
 * Saves the module in the workshop to the library. One with problems is not
 * written, as it could not be read back.
 */
export const saveModule = async () => {
  if (editor.issues().some(({ severity }) => severity === 'error')) return;

  // As it is now: it may be changed again while it is being written.
  const spec = editor.spec();
  const text = JSON.stringify(spec);
  const id = await library.save({ id: editor.saved().id, spec });

  editor.markSaved({ id, text });
};
