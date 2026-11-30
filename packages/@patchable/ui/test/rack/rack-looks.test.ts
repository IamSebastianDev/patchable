import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import '../../src/theme/theme.css';
import { Rack } from '../../src/rack/rack.component.js';
import { memoryPatches } from '../fixtures/patch-files.js';

/** Everything a rack draws besides knobs and jacks, with looks of its own. */
const spec: ModuleSpec = {
  name: 'Poster',
  color: 'bone',
  finish: 'porcelain',
  controls: [
    { id: 'level', kind: 'slider', min: 0, max: 1, default: 0.25, size: 90 },
    { id: 'sun', kind: 'decal', shape: 'circle', x: 30, y: 200, size: 40, color: 'signal' },
    { id: 'art', kind: 'image', source: 'data:image/png;base64,iVBORw0KGgo=', turn: 15 },
  ],
  nodes: [],
  wires: [],
};

const nothing = () => undefined;

test('draws a module in a rack as it was designed', () => {
  const host = document.createElement('div');
  document.body.replaceChildren(host);
  const level = grain(0.25);

  mount(
    () =>
      Rack({
        modules: grain([
          { id: 'one', spec, at: grain({ row: 0, x: 0 }), values: { level }, levels: {} },
        ]),
        choices: grain([]),
        files: memoryPatches().files,
        onAdd: nothing,
        onRemove: nothing,
        cables: grain([]),
        power: grain({ psu: { powered: false, tripped: false, load: 0, brownout: 0 } }),
        autowire: grain(true),
        history: {
          canUndo: grain(false),
          canRedo: grain(false),
          undo: () => undefined,
          redo: () => undefined,
        },
        onDuplicate: () => undefined,
        onEdit: () => undefined,
        onReset: () => undefined,
        onUnpatch: () => undefined,
        onAutowire: () => undefined,
        onConnectPower: () => undefined,
        onDisconnectPower: () => undefined,
        wired: grain({ psu: ['one'] }),
        screws: grain('slit'),
        caseStyle: grain('wood'),
        onCaseStyle: nothing,
        size: grain({ hp: 30, rows: 1 }),
        onResize: nothing,
        onRowKind: nothing,
        onMove: nothing,
        cableColor: grain('rust'),
        cableOpacity: grain(1),
        onCableOpacity: nothing,
        onDim: nothing,
        onCableColor: nothing,
        onRecolor: nothing,
        onPower: nothing,
        onPowerAll: nothing,
        onPlug: nothing,
        onUnplug: nothing,
        onProbe: nothing,
        reading: grain(undefined),
        onScrews: nothing,
      }),
    { to: host },
  );
  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const panel = find('[data-module="one"]');

  expect([panel.dataset['color'], panel.dataset['finish']]).toEqual(['bone', 'porcelain']);
  expect(find('[data-part="slider-track"]').offsetHeight).toBe(90);
  expect(find('[data-part="decal"]').style.width).toBe('40px');
  expect(find('[data-part="picture"]').style.rotate).toBe('15deg');

  level.set(0.75);
  expect(find('[data-part="slider-value"]')).toHaveProperty('value', '0.75');
});
