import { expect, test } from 'vitest';
import { presetControls } from '../../src/preset/preset-controls.js';
import { vcf } from '../fixtures/vcf.js';

test('offers presets only for persistent panel settings, excluding supply power', () => {
  const spec = {
    ...vcf,
    controls: [
      ...vcf.controls,
      { id: 'slide', kind: 'slider' as const, min: 0, max: 1, default: 0.5 },
      { id: 'wave', kind: 'switch' as const, options: ['sine', 'square'] },
      { id: 'hold', kind: 'button' as const, mode: 'toggle' as const },
      { id: 'strike', kind: 'button' as const },
      { id: 'light', kind: 'led' as const },
    ],
  };

  expect(presetControls(spec).map(({ id }) => id)).toEqual([
    'cutoff',
    'res',
    'cvamt',
    'mode',
    'slide',
    'wave',
    'hold',
  ]);
  expect(
    presetControls({
      ...vcf,
      controls: [{ id: 'on', kind: 'switch', options: ['off', 'on'] }],
      nodes: [{ id: 'power', type: 'supply' }],
      wires: [['on', 'power.on']],
    }),
  ).toEqual([]);
  expect(presetControls({ ...vcf, controls: [] })).toEqual([]);
});
