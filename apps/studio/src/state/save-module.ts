import { changed } from './changed.js';
import { editor } from './editor.js';
import { library } from './library.js';
import { rack } from './rack.js';

/**
 * Saves the module in the workshop to the library, and brings the rack's copies
 * of it up to date. One with problems is not written, as it could not be read
 * back.
 */
export const saveModule = async () => {
  if (editor.issues().some(({ severity }) => severity === 'error')) return;

  // As it is now: it may be changed again while it is being written.
  const spec = editor.spec();
  editor.quietly(() => editor.model().id.set(spec.id));
  const text = JSON.stringify(spec);
  const id = await library.save({ id: editor.saved().id, spec });
  editor.markSaved({ id, text });

  if (!rack.modules().some(({ source }) => source === id)) return;

  rack.revise({ source: id, spec: structuredClone(spec) });
  changed.update((names) => [...new Set([...names, spec.name])]);
};
