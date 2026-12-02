import { grain } from '@grainular/grains';
import { iterRetis } from '@patchable/modules';
import { expect, test } from 'vitest';
import { grab } from '../fixtures/drag.js';
import { mountRack } from '../fixtures/mount-rack.js';

const mounted = () => {
  const rack = mountRack();
  const values = Object.fromEntries(
    iterRetis.controls.flatMap((control) => {
      if (control.kind === 'button') return [[control.id, grain(Number(control.default ?? false))]];
      if (control.kind === 'knob') return [[control.id, grain(control.default)]];
      return [];
    }),
  );
  const levels = Object.fromEntries(
    iterRetis.controls.filter((control) => control.kind === 'led').map(({ id }) => [id, grain(0)]),
  );
  rack.modules.set([{ id: 'iter', spec: iterRetis, at: grain({ row: 0, x: 0 }), values, levels }]);
  rack.cables.set([]);
  const button = (name: string) =>
    [
      ...rack
        .find('[data-module="iter"]')
        .querySelectorAll<HTMLButtonElement>('[data-part="button"]'),
    ].find((part) => part.querySelector('.sr-only')?.textContent?.trim() === name)!;
  return { ...rack, values, levels, button };
};

test('draws one pad with four possible lamp colours and follows the strongest lamp', () => {
  const { button, levels, find } = mounted();
  const pad = button('Pad 1');
  const light = pad.querySelector<HTMLElement>('[data-part="button-light"]')!;
  expect(find('[data-module="iter"]').dataset).toMatchObject({
    color: 'aluminium',
    finish: 'machined',
  });
  expect(getComputedStyle(pad.querySelector('.push-cap')!).backgroundImage).toBe('none');
  levels['pad1_light1']!.set(0.35);
  expect(light.dataset['light']).toBe('chalk');
  expect(pad.dataset['lit']).toBe('true');
  levels['pad1_light2']!.set(1);
  expect(light.dataset['light']).toBe('linen');
  levels['pad1_light2']!.set(0);
  levels['pad1_light1']!.set(0);
  levels['pad1_light3']!.set(0.7);
  expect(light.dataset['light']).toBe('sage');
  levels['pad1_light3']!.set(0);
  levels['pad1_light4']!.set(0.7);
  expect(light.dataset['light']).toBe('pewter');
});

test('sends momentary pad presses while Select stays latched between presses', () => {
  const { button, values } = mounted();
  const pad = button('Pad 16');
  const hand = grab(pad);
  expect(values['pad16']!()).toBe(1);
  hand.dropOn(pad);
  expect(values['pad16']!()).toBe(0);
  const select = button('Select');
  grab(select).dropOn(select);
  expect(values['select']!()).toBe(1);
  grab(select).dropOn(select);
  expect(values['select']!()).toBe(0);
});
