import { createPresets } from '../storage/create-presets.js';
import { database } from './database.js';

export const presets = createPresets(database);

await presets.ready;
