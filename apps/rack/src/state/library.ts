import { createLibrary } from '../storage/create-library.js';
import { database } from './database.js';

export const library = createLibrary(database);

// Everything that follows may refer to a saved module, so this comes first.
await library.ready;
