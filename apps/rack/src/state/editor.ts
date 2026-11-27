import { createEditor } from '@patchable/editor';
import * as v from 'valibot';
import { PreferencesSchema } from '../storage/preferences-schema.js';
import { database } from './database.js';
import { library } from './library.js';

/** Lives as long as the app, so that a module survives a look at the rack. */
export const editor = createEditor();

const read = v.safeParse(PreferencesSchema, await database.get('state', 'preferences'));
const editing = read.success ? read.output.editing : undefined;
const last = library.modules().find(({ id }) => id === editing);

// Back to the module that was open, which is nothing to undo.
if (last) editor.quietly(() => editor.start(last.spec, last.id));
