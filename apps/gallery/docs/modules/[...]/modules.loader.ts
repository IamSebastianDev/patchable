import type { AuroraContentLoader } from '@grainular/aurora';
import { readModules } from '../../../src/read-modules';

export default (() =>
  readModules().map(({ slug, spec }) => ({
    slug,
    data: { module: spec },
    meta: { title: spec.name, description: spec.description ?? '' },
  }))) satisfies AuroraContentLoader;
