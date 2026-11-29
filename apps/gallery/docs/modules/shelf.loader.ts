import type { AuroraContentLoader } from '@grainular/aurora';
import { moduleIndex } from '../../src/module-index';
import { readModules } from '../../src/read-modules';

export default (async () => {
  const modules = readModules();

  return {
    data: {
      modules: modules.map(({ slug, spec }) => ({ slug, spec })),
      moduleIndex: { items: moduleIndex(modules) },
    },
  };
}) satisfies AuroraContentLoader;
