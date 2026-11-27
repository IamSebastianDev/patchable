import { existingModules } from '@patchable/editor';
import { supplies } from '@patchable/modules';

/** What comes with the app: modules to patch, and supplies to power them. */
export const builtIns = [...existingModules, ...supplies];
