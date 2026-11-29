import type { AuroraContentLoader } from '@grainular/aurora';
import { readModules } from '../../../src/read-modules';

export default (async () =>
  readModules().map(({ slug, spec, file }) => ({
    slug,
    data: { module: spec, filename: file.name },
    meta: { title: spec.name, description: spec.description ?? '' },
  }))) satisfies AuroraContentLoader;
