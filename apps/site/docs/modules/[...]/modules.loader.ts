import type { AuroraContentLoader } from '@grainular/aurora';
import { moduleIndex } from '../../../src/module-index';
import { readModules } from '../../../src/read-modules';

export default (async () => {
  const modules = readModules();
  const items = moduleIndex(modules);

  return modules.map(({ slug, spec, file, contributed }) => ({
    slug,
    data: {
      module: spec,
      filename: file.name,
      contributed,
      moduleIndex: { items, selected: slug },
    },
    meta: { title: spec.name, description: spec.description ?? '' },
  }));
}) satisfies AuroraContentLoader;
