import { createPatches } from '../storage/create-patches.js';
import { database } from './database.js';

export const patches = createPatches(database);
