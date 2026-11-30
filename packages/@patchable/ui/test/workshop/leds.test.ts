import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import type { Control, ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { Rack } from '../../src/rack/rack.component.js';
import { memoryPatches } from '../fixtures/patch-files.js';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const corner = () => getComputedStyle(lamp()).borderTopLeftRadius;

type Slide = { readonly type: 'input' | 'change'; readonly to: string };

/** Moves a range input, as far as the page can tell. */
const slide = (slider: HTMLInputElement, { type, to }: Slide) => {
  slider.value = to;
  slider.dispatchEvent(new Event(type, { bubbles: true }));
};

const lamp = () => document.querySelector<HTMLElement>('[data-part="led"]')!;
const glow = () => lamp().style.getPropertyValue('--glow');
const light = () => getComputedStyle(lamp(), '::after');

const nothing = () => undefined;

type Settings = Omit<Extract<Control, { kind: 'led' }>, 'id' | 'kind'>;

/** A rack holding one module with one LED, and the grain that lights it. */
const mountLamp = (settings: Settings) => {
  const level = grain(0);
  const spec: ModuleSpec = {
    name: 'Lamp',
    controls: [{ id: 'lamp', kind: 'led', ...settings }],
    nodes: [],
    wires: [],
  };
  const host = document.createElement('div');
  document.body.replaceChildren(host);

  mount(
    () =>
      Rack({
        modules: grain([
          { id: 'one', spec, at: grain({ row: 0, x: 0 }), values: {}, levels: { lamp: level } },
        ]),
        choices: grain([]),
        files: memoryPatches().files,
        onAdd: nothing,
        onRemove: nothing,
        cables: grain([]),
        power: grain({ psu: { powered: true, tripped: false, load: 0, brownout: 0 } }),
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
        onPowerAll: () => undefined,
        onPlug: nothing,
        onUnplug: nothing,
        onProbe: nothing,
        reading: grain(undefined),
        onScrews: nothing,
      }),
    { to: host },
  );

  return level;
};

test('is as bright as its signal is strong', () => {
  const level = mountLamp({});
  expect(glow()).toBe('0');

  level.set(0.4);

  expect([glow(), light().opacity]).toEqual(['0.4', '0.4']);
});

test('is only on or off as a gate, from its threshold', () => {
  const level = mountLamp({ behaviour: 'gate', threshold: 0.3 });

  level.set(0.2);
  expect(glow()).toBe('0');
  level.set(0.35);
  expect(glow()).toBe('1');
});

test('can be added and configured in the workshop', async () => {
  const { editor, part, find, change, input } = mountWorkshop();
  part('add-led').click();
  await expect.poll(() => input('size')).toBeTruthy();
  const behaviour = find('[data-field="behaviour"]');

  if (behaviour instanceof HTMLSelectElement) change(behaviour, 'gate');
  change(input('size'), '24');
  find('[data-swatch="teal"]').click();

  expect(editor.spec().controls.at(-1)).toMatchObject({
    behaviour: 'gate',
    size: 24,
    color: 'teal',
  });
  expect(editor.issues()).toEqual([]);
  expect(lamp().offsetWidth).toBe(24);
});

test('goes from round to square on a slider, as one step to undo', async () => {
  const { editor, part, input } = mountWorkshop();
  part('add-led').click();
  await expect.poll(() => input('rounding')?.value).toBe('100');
  await Promise.resolve();
  const slider = input('rounding');
  expect(corner()).toBe('50%');

  slide(slider, { type: 'input', to: '40' });
  await Promise.resolve();
  expect(corner()).toBe('20%');
  slide(slider, { type: 'input', to: '0' });
  slide(slider, { type: 'change', to: '0' });

  expect(editor.spec().controls.at(-1)).toMatchObject({ rounding: 0 });
  editor.undo();
  expect([corner(), input('rounding').value]).toEqual(['50%', '100']);
  expect(editor.spec().controls.at(-1)).not.toHaveProperty('rounding');
});
