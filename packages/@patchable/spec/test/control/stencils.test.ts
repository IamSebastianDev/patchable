import { expect, test } from 'vitest';
import { checkStencils } from '../../src/control/check-stencils.js';
import type { ModuleSpec } from '../../src/module/module-schema.js';

const module = (behind: string): ModuleSpec => ({
  id: 'Test:Stencil',
  name: 'Stencil',
  creator: 'Test',
  controls: [
    { id: 'shape', kind: 'decal', shape: 'circle' },
    { id: 'knob', kind: 'knob', min: 0, max: 1, default: 0 },
    { id: 'lamp', kind: 'led', behind },
  ],
  nodes: [],
  wires: [],
});

test('puts an LED behind printing only', () => {
  expect(checkStencils(module('shape'))).toEqual([]);
  expect(checkStencils(module('knob'))).toHaveLength(1);
  expect(checkStencils(module('gone'))).toHaveLength(1);
});
