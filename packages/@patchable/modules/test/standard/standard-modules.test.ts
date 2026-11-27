import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { standardModules } from '../../src/standard/standard-modules.js';
import { offline } from '../fixtures/offline.js';

test.each(standardModules.map((spec) => [spec.name, spec] as const))(
  '%s can be built',
  (_, spec) => {
    expect(() => instantiate(spec, offline())).not.toThrow();
  },
);
