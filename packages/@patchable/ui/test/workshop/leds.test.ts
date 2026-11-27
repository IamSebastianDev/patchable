import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import type { Control, ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { Rack } from '../../src/rack/rack.component.js';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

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
        modules: [{ id: 'one', spec, values: {}, levels: { lamp: level } }],
        cables: grain([]),
        powered: grain(true),
        screws: grain('slit'),
        onPower: nothing,
        onPlug: nothing,
        onUnplug: nothing,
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
