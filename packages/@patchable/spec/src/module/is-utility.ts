import type { ModuleSpec } from './module-schema.js';

/** Whether a module belongs in a utility row. */
export const isUtility = ({ height }: Pick<ModuleSpec, 'height'>) => height === '1u';
