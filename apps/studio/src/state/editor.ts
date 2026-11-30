import { createEditor } from '@patchable/editor';
import { library } from './library.js';
import { preferences } from './preferences.js';

/** Lives as long as the app, so that a module survives a look at the rack. */
export const editor = createEditor();

const last = library.modules().find(({ id }) => id === preferences.editing());

// Back to the module that was open, which is nothing to undo.
if (last) editor.quietly(() => editor.start(last.spec, last.id));
