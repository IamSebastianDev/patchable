import { database } from './database.js';
import { editor } from './editor.js';

/** Notes which library module is open, for next time. */
export const rememberEditing = () =>
  editor.saved.subscribe(({ id: editing }) => {
    void database.put('state', {
      id: 'preferences',
      version: 1,
      ...(editing !== undefined && { editing }),
    } as { id: string });
  });
