import { createEditor } from '@patchable/editor';

/** Lives as long as the app, so that a module survives a look at the rack. */
export const editor = createEditor();
