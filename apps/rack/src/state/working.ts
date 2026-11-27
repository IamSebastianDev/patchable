import * as v from 'valibot';
import { WorkingSchema } from '../storage/working-schema.js';
import { database } from './database.js';

const read = v.safeParse(WorkingSchema, await database.get('state', 'rack'));

/** The rack as it was left, if it was ever kept. */
export const working = read.success ? read.output : undefined;
