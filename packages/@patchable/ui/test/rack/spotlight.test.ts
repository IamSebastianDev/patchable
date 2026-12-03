import type { ModuleSpec } from '@patchable/spec';
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { jackTooltip } from '../../src/jack/jack-tooltip.js';
import { hoverHints } from '../../src/shared/hover-hints.js';
import { mountRack } from '../fixtures/mount-rack.js';

const over = (element: Element, type: string) =>
  element.dispatchEvent(new PointerEvent(type, { bubbles: type === 'pointermove' }));

afterEach(() => hoverHints.overlays.set(true));

test('turns off highlights while leaving signal inspection available', async () => {
  const { jack, find, probes, cables } = mountRack();
  cables.set([
    { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } },
    { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'r' } },
  ]);
  await expect.poll(() => jack('out', 'r')).toBeTruthy();
  over(jack('out', 'r'), 'pointermove');
  expect(probes.at(-1)).toBe('out.r');
  await expect.poll(faded).toEqual(['true', 'false']);

  hoverHints.overlays.set(false);
  await expect.poll(faded).toEqual(['false', 'false']);
  expect(probes.at(-1)).toBe('out.r');
  over(jack('out', 'l'), 'pointermove');
  expect(probes.at(-1)).toBe('out.l');
  over(find('[data-entry="out"]'), 'pointerenter');
  expect(find('[data-slot="vco"]').dataset['dimmed']).toBe('false');

  hoverHints.overlays.set(true);
  over(jack('out', 'r'), 'pointermove');
  await expect.poll(faded).toEqual(['true', 'false']);
  expect(probes.at(-1)).toBe('out.r');
});

/** Whether each cable that is in the case steps back. */
const faded = () =>
  [...document.querySelectorAll<SVGElement>('svg.cable')]
    .filter((cable) => cable.querySelector('[data-cable]:not([data-cable=""])'))
    .map((cable) => cable.dataset['faded']);

test('dims the other modules while one is pointed at in the list', async () => {
  const { find } = mountRack();
  const dimmed = () => ['vco', 'out'].map((id) => find(`[data-slot="${id}"]`).dataset['dimmed']);

  over(find('[data-entry="out"]'), 'pointerenter');
  await expect.poll(dimmed).toEqual(['true', 'false']);
  over(find('[data-entry="out"]'), 'pointerleave');

  await expect.poll(dimmed).toEqual(['false', 'false']);
});

test('fades the cables that have nothing to do with the jack pointed at', async () => {
  const { jack, find, cables } = mountRack();
  cables.set([
    { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } },
    { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'r' } },
  ]);
  await expect.poll(() => jack('out', 'l')).toBeTruthy();

  // Styled once as they stand, so that there is something to fade from.
  expect(getComputedStyle(find('svg.cable')).opacity).toBe('1');
  over(jack('out', 'r'), 'pointermove');

  await expect.poll(faded).toEqual(['true', 'false']);
  // Only after a moment, so that a pointer passing over changes nothing.
  const first = find('svg.cable[data-faded="true"]');
  expect(getComputedStyle(first).opacity).toBe('1');
  await expect.poll(() => getComputedStyle(first).opacity).toBe('0.1');
  expect(find('[data-part="stage"]')).toBeTruthy();
});

const tip = (jack: Element) => jack.querySelector<HTMLElement>('[data-part="jack-tip"]')!;

const said = (found: Element) => tip(found).querySelector('.jack-tip-text')!.textContent;

test('says what a jack takes or gives', async () => {
  const { jack } = mountRack();
  await expect.poll(() => jack('out', 'l')).toBeTruthy();

  expect([said(jack('out', 'l')), said(jack('vco', 'out'))]).toEqual([
    'Left · Signal in\nAudio for the left side. Heard on both while Right is unpatched.',
    'Out · Signal out\nA sine wave.',
  ]);
});

test('names and describes a jack that has both', () => {
  const jack = {
    id: 'out',
    kind: 'jack',
    dir: 'out',
    name: 'Sine',
    description: 'Smooth.',
  } as const;
  const spec: ModuleSpec = {
    id: 'Test:Tone',
    name: 'Tone',
    creator: 'Test',
    controls: [jack],
    nodes: [],
    wires: [],
  };

  expect(jackTooltip(spec, jack)).toBe('Sine · Signal out\nSmooth.');
});

test('floats what a jack says while pointed at, but not with a cable in the hand', async () => {
  const { jack } = mountRack();
  await expect.poll(() => jack('out', 'l')).toBeTruthy();
  const source = jack('vco', 'out');
  const shown = () => tip(source).matches(':popover-open') && tip(source).checkVisibility();

  await userEvent.hover(source);
  await expect.poll(shown).toBe(true);
  // Not to be seen until the pointer has stayed.
  expect(getComputedStyle(tip(source)).opacity).toBe('0');
  await expect.poll(() => getComputedStyle(tip(source)).opacity).toBe('1');
  source.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  await expect.poll(shown).toBe(false);
  window.dispatchEvent(new PointerEvent('pointercancel'));
  await userEvent.unhover(source);
});
