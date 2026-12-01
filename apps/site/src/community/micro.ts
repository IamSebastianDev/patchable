import { readModule } from '@patchable/editor';
import text from '../../../../community/modules/micro.json?raw';

const { spec, issues } = readModule(text);
if (!spec) throw new Error(`MICRO: ${issues.map(({ message }) => message).join(' ')}`);

/** Use the contributed definition itself so the demos and catalog stay in step. */
export const micro = spec;
