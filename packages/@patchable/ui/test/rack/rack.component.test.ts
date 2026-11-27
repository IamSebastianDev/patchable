import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

test('draws a panel per module, with the controls of its spec', () => {
  const { all } = mountRack();
  const texts = (selector: string) => all(selector).map((node) => node.textContent?.trim());

  expect(texts('[data-part="panel-title"]')).toEqual(['VCO', 'OUT', 'PSU']);
  expect(texts('[data-part="label"]')).toEqual([
    'Tune',
    'Out',
    'Volume',
    'L',
    'R',
    'Power',
    '200 mA',
  ]);
});

test('draws cables as real SVG', () => {
  const { all } = mountRack();
  // Only a path parsed in the SVG namespace is one of these, and has a length.
  const lengths = all('[data-part="cable"]:not([d=""])').map((path) =>
    path instanceof SVGPathElement ? path.getTotalLength() > 0 : false,
  );

  expect(lengths).toEqual([true]);
});

test('reports a press of the power switch and shows the state it is given', () => {
  const { find, powered, presses } = mountRack();

  find('[data-part="switch"]').click();
  expect(presses).toHaveLength(1);
  expect(find('[data-part="switch"]').dataset['on']).toBe('false');

  powered.set(true);
  expect(find('[data-part="switch"]').dataset['on']).toBe('true');
});
