import { createPatchFavorites } from '../storage/create-patch-favorites.js';
import { database } from './database.js';

export const patchFavorites = createPatchFavorites(database);
