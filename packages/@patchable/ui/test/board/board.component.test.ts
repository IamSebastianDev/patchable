import { expect, test } from 'vitest';
import { grab } from '../fixtures/drag.js';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

/** A workshop turned to its back. */
const mountBoard = () => {
  const workshop = mountWorkshop();
  workshop.part('flip').click();
  // Drag gestures need their targets on screen.
  workshop.part('stage').scrollIntoView();
  return workshop;
};

const at = (clientX: number, clientY: number) => ({ clientX, clientY, bubbles: true });
const findIn = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const box = (selector: string) => {
  const { x, y, width, height } = findIn(selector).getBoundingClientRect();
  return { x, y, width, height };
};
const path = (wires: Element[]) => wires.filter((wire) => wire.getAttribute('d'));

test('draws the nodes, a pin per endpoint and a trace per wire', () => {
  const { all, chip } = mountBoard();

  expect(chip('osc')).toBeDefined();
  expect(all('[data-pin]').map((found) => found.dataset['pin'])).toEqual([
    'tune',
    'out',
    'osc.frequency',
    'osc.detune',
    'osc.type',
    'osc.out',
  ]);
  expect(path(all('[data-part="wire"]'))).toHaveLength(2);
});

test('inserts a node and inspects it', () => {
  const { part, chip, input } = mountBoard();

  part('insert-gain').click();

  expect(chip('gain1').dataset['selected']).toBe('true');
  expect(input('gain').placeholder).toBe('1');
});

test('sets a param of a node, and clears it again', () => {
  const { part, input, change, node } = mountBoard();
  part('insert-gain').click();
  const params = () => node('gain1')?.params;

  change(input('gain'), '0');
  expect(params()).toEqual({ gain: 0 });

  change(input('gain'), '');
  expect(params()).toBeUndefined();
});

test('wires a source to a target, either way round', () => {
  const { part, pin, wires } = mountBoard();
  part('insert-gain').click();

  grab(pin('osc.out')).dropOn(pin('gain1.in'));
  grab(pin('gain1.gain')).dropOn(pin('tune'));

  expect(wires()).toContainEqual(['osc.out', 'gain1.in']);
  expect(wires()).toContainEqual(['tune', 'gain1.gain']);
});

test('refuses a wire between types that do not fit', () => {
  const { pin, wires } = mountBoard();
  const before = wires();

  grab(pin('tune')).dropOn(pin('osc.type'));
  grab(pin('osc.out')).dropOn(pin('tune'));

  expect(wires()).toEqual(before);
});

test('shows which pins can take the wire in the hand', () => {
  const { pin } = mountBoard();
  const state = (name: string) => pin(name).dataset['state'];

  const hand = grab(pin('tune'));
  hand.moveOver(pin('osc.detune'));

  expect([state('osc.detune'), state('osc.frequency'), state('osc.type')]).toEqual([
    'over',
    'target',
    'dim',
  ]);
  hand.dropOn(pin('osc.detune'));
});

test('moves a wire by its wired end, and unwires it on bare board', () => {
  const { pin, wires, part } = mountBoard();

  grab(pin('osc.frequency')).dropOn(pin('osc.detune'));
  expect(wires()).toContainEqual(['tune', 'osc.detune']);
  expect(wires()).not.toContainEqual(['tune', 'osc.frequency']);

  grab(pin('osc.detune')).dropOn(part('flip'));
  expect(wires()).toEqual([['osc.out', 'out']]);
});

test('takes the wires off a pin with Delete, leaving the selection alone', () => {
  const { pin, wires, chip } = mountBoard();

  pin('out').dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));

  expect(wires()).toEqual([['tune', 'osc.frequency']]);
  expect(chip('osc')).toBeDefined();
});

test.each([
  ['its name', '[data-chip="osc"] [data-part="chip-name"]'],
  ['its body', '[data-chip="osc"]'],
  ['a port label', '[data-chip="osc"] span'],
])('moves a node by %s', (_, selector) => {
  const { chip, node } = mountBoard();
  const before = { x: chip('osc').offsetLeft, y: chip('osc').offsetTop };

  findIn(selector).dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointerup', at(130, 120)));

  expect(node('osc')).toMatchObject({ x: before.x + 30, y: before.y + 20 });
});

test('takes its pins and wires along while being dragged', () => {
  const { chip, pin, all, node } = mountBoard();
  const traces = () => all('[data-part="wire"]').map((wire) => wire.getAttribute('d'));
  const element = chip('osc');
  const before = { pin: pin('osc.out').style.left, traces: traces() };

  element.dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointermove', at(140, 130)));

  expect(chip('osc')).toBe(element);
  expect(Number.parseFloat(pin('osc.out').style.left)).toBe(Number.parseFloat(before.pin) + 40);
  expect(traces()[0]).not.toBe(before.traces[0]);
  expect(traces()[1]).not.toBe(before.traces[1]);

  window.dispatchEvent(new PointerEvent('pointercancel'));
  expect(traces()).toEqual(before.traces);
  expect(node('osc')).not.toHaveProperty('x');
});

test('keeps its pins, and their focus, while the module changes', () => {
  const { pin, part, input, change } = mountBoard();
  const output = pin('osc.out');
  output.focus();
  part('insert-gain').click();

  change(input('id'), 'level');

  expect(pin('osc.out')).toBe(output);
  expect(pin('level.in')).toBeDefined();
});

test('shows where a node is after every move', () => {
  const { input, chip } = mountBoard();
  const move = () => {
    chip('osc').dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
    window.dispatchEvent(new PointerEvent('pointerup', at(110, 110)));
  };

  move();
  move();

  expect([input('x').value, input('y').value]).toEqual([
    String(chip('osc').offsetLeft),
    String(chip('osc').offsetTop),
  ]);
});

test('keeps the stage and the panel in place on a flip', () => {
  const { part } = mountWorkshop();
  const stage = box('[data-part="stage"]');
  const panel = box('[data-module="draft"]');

  part('flip').click();
  part('insert-biquadFilter').click();
  part('insert-oscillator').click();

  expect(box('[data-part="stage"]')).toMatchObject({ width: stage.width, height: stage.height });
  // The board grows to the right of where the panel was.
  expect(box('[data-board]')).toMatchObject({ x: panel.x, y: panel.y });
});

const point = (element: Element, type: string) => element.dispatchEvent(new PointerEvent(type));

/** What the pointer would find half way along a path. */
const midway = (hit: Element) => {
  if (!(hit instanceof SVGPathElement)) return null;
  const { x, y } = hit
    .getPointAtLength(hit.getTotalLength() / 2)
    .matrixTransform(hit.getScreenCTM()!);

  return document.elementFromPoint(x, y);
};

test('has every wire under the pointer, along its run', () => {
  const { all } = mountBoard();
  const hits = all('[data-part="wire-hit"]').filter((hit) => hit.getAttribute('d'));

  expect(hits.map(midway)).toEqual(hits);
});

test('fades the other wires while a wire, or a pin of one, is pointed at', async () => {
  const { all, pin } = mountBoard();
  const faded = () =>
    all('[data-part="wire"]')
      .slice(0, 2)
      .map((wire) => wire.closest('svg')!.dataset['faded']);
  const hit = () => all('[data-part="wire-hit"]')[0]!;

  point(hit(), 'pointerenter');
  await expect.poll(faded).toEqual(['false', 'true']);
  point(hit(), 'pointerleave');
  await expect.poll(faded).toEqual(['false', 'false']);

  point(pin('out'), 'pointerenter');
  await expect.poll(faded).toEqual(['true', 'false']);
  point(pin('out'), 'pointerleave');
  // A pin without wires has nothing to show.
  point(pin('osc.detune'), 'pointerenter');
  await expect.poll(faded).toEqual(['false', 'false']);
});
