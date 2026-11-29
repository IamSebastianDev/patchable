import type { AuroraContentLoader } from '@grainular/aurora';
import { readModules } from '../src/read-modules';

export default (() => ({ data: { modules: readModules() } })) satisfies AuroraContentLoader;
