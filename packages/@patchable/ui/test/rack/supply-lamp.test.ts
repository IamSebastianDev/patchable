import { grain } from '@grainular/grains';
import { supplies } from '@repository/fixtures';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

/** A supply with a power light of its own, wired from the load. */
const withLamp: ModuleSpec = {
  ...supplies[0],
  controls: [
    ...supplies[0].controls,
    { id: 'lamp', kind: 'led', behaviour: 'gate', threshold: 0.1, x: 60, y: 280 },
  ],
  wires: [...supplies[0].wires, ['psu.load', 'lamp']],
};

test('lights an LED on a supply load while there is power', async () => {
  const { find, modules, cables, powered } = mountRack();
  cables.set([]);
  modules.set([{ id: 'psu', spec: withLamp, at: grain({ row: 0, x: 0 }), values: {}, levels: {} }]);
  await expect.poll(() => find('[data-slot="psu"] [data-part="led"]')).toBeTruthy();
  const glow = () => find('[data-slot="psu"] .led .led-lamp').style.getPropertyValue('--glow');
  expect(glow()).toBe('0');

  powered.set(true);

  expect(glow()).toBe('1');
});

test('lights a rail light, a gate at 0, even with nothing drawing', async () => {
  const { find, modules, cables, powered, load } = mountRack();
  const rail: ModuleSpec = {
    ...supplies[0],
    controls: [
      ...supplies[0].controls,
      { id: 'rail', kind: 'led', behaviour: 'gate', threshold: 0, x: 60, y: 280 },
    ],
    wires: [...supplies[0].wires, ['psu.load', 'rail']],
  };
  load.set(0);
  cables.set([]);
  modules.set([{ id: 'psu', spec: rail, at: grain({ row: 0, x: 0 }), values: {}, levels: {} }]);
  await expect.poll(() => find('[data-slot="psu"] [data-part="led"]')).toBeTruthy();

  powered.set(true);

  expect(find('[data-slot="psu"] .led .led-lamp').style.getPropertyValue('--glow')).toBe('1');
});

test('says what is drawn only while its readout is pointed at', async () => {
  const { find, modules, cables } = mountRack();
  const quiet: ModuleSpec = {
    ...supplies[0],
    controls: supplies[0].controls.map((control) =>
      control.kind === 'meter' ? Object.assign({}, control, { style: 'readout' }) : control,
    ),
  };
  cables.set([]);
  modules.set([{ id: 'psu', spec: quiet, at: grain({ row: 0, x: 0 }), values: {}, levels: {} }]);
  await expect.poll(() => find('[data-slot="psu"] [data-part="meter-text"]')).toBeTruthy();
  const reading = () => find('[data-slot="psu"] [data-part="meter-text"]');
  expect(reading().matches(':popover-open')).toBe(false);

  // The directive takes up its parent once it is in the page.
  await Promise.resolve();
  find('[data-slot="psu"] [data-part="meter"]').dispatchEvent(new PointerEvent('pointerenter'));

  await expect.poll(() => reading().matches(':popover-open')).toBe(true);
  expect(reading().textContent.trim()).toBe('60/200');
});
