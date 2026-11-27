import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

test('draws a panel per module, with the controls of its spec', () => {
  const { all } = mountRack();
  const texts = (selector: string) => all(selector).map((node) => node.textContent?.trim());

  expect(texts('[data-part="panel-title"]')).toEqual(['VCO', 'OUT']);
  expect(texts('[data-part="knob-label"]')).toEqual(['Tune', 'Volume']);
  expect(texts('[data-part="jack-label"]')).toEqual(['Out', 'L', 'R']);
});

test('draws cables as real SVG', () => {
  const { all } = mountRack();
  // Only a path parsed in the SVG namespace is one of these, and has a length.
  const lengths = all('[data-part="cable"]:not([d=""])').map((path) =>
    path instanceof SVGPathElement ? path.getTotalLength() > 0 : false,
  );

  expect(lengths).toEqual([true]);
});

test('reports a press of the power button and shows the state it is given', () => {
  const { find, powered, presses } = mountRack();

  find('[data-part="power"]').click();
  expect(presses).toHaveLength(1);
  expect(find('[data-part="power"]').getAttribute('aria-pressed')).toBe('false');

  powered.set(true);
  expect(find('[data-part="power"]').getAttribute('aria-pressed')).toBe('true');
});
