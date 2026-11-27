import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

test('draws a panel per module, with the controls of its spec', () => {
  const { all } = mountRack();
  const texts = (selector: string) => all(selector).map((node) => node.textContent?.trim());

  expect(texts('.panel-title')).toEqual(['VCO', 'OUT']);
  expect(texts('.knob-label')).toEqual(['Tune', 'Volume']);
  expect(texts('.jack-label')).toEqual(['Out', 'L', 'R']);
});

test('draws cables as real SVG', () => {
  const { all } = mountRack();
  // Only a path parsed in the SVG namespace is one of these, and has a length.
  const lengths = all('.cable path').map((path) =>
    path instanceof SVGPathElement ? path.getTotalLength() > 0 : false,
  );

  expect(lengths).toEqual([true]);
});

test('reports a press of the power button and shows the state it is given', () => {
  const { find, powered, presses } = mountRack();

  find('.rack-power').click();
  expect(presses).toHaveLength(1);
  expect(find('.rack-power').getAttribute('aria-pressed')).toBe('false');

  powered.set(true);
  expect(find('.rack-power').getAttribute('aria-pressed')).toBe('true');
});
