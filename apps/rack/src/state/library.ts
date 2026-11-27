import { createLibrary } from '../storage/create-library.js';
import { openDatabase } from '../storage/open-database.js';

export const library = createLibrary(openDatabase());
