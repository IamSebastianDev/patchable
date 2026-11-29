import type { AuroraContentLoader } from '@grainular/aurora';
import { readModules } from '../../src/read-modules';

export default (async () => ({
  data: { modules: readModules().map(({ slug, spec }) => ({ slug, spec })) },
})) satisfies AuroraContentLoader;
