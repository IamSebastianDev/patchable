import { expect, test } from 'vitest';
import { grab } from '../fixtures/drag.js';
import { mountRack } from '../fixtures/mount-rack.js';

const toLeft = { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } };
const toRight = { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'r' } };

test('patches from an output to an input', () => {
  const { jack, cables, all } = mountRack();

  grab(jack('vco', 'out')).dropOn(jack('out', 'r'));

  expect(cables()).toEqual([toLeft, toRight]);
  expect(all('[data-part="cable"][d]:not([d=""])')).toHaveLength(2);
});

test('patches from an input back to an output', () => {
  const { jack, cables } = mountRack();

  grab(jack('out', 'r')).dropOn(jack('vco', 'out'));

  expect(cables()).toEqual([toLeft, toRight]);
});

test('moves a cable by grabbing its input', () => {
  const { jack, cables } = mountRack();

  grab(jack('out', 'l')).dropOn(jack('out', 'r'));

  expect(cables()).toEqual([toRight]);
});

test('unplugs a cable dropped away from any jack', () => {
  const { jack, cables, find } = mountRack();

  grab(jack('out', 'l')).dropOn(find('[data-part="switch"]'));

  expect(cables()).toEqual([]);
});

test('does not join two inputs', () => {
  const { jack, cables } = mountRack();

  grab(jack('out', 'r')).dropOn(jack('out', 'l'));

  expect(cables()).toEqual([toLeft]);
});

test('puts a pulled cable back where it was dropped on its own input', () => {
  const { jack, cables } = mountRack();

  grab(jack('out', 'l')).dropOn(jack('out', 'l'));

  expect(cables()).toEqual([toLeft]);
});

test('shows where the cable in the hand can go', () => {
  const { jack } = mountRack();
  const state = (module: string, id: string) => jack(module, id).dataset['state'];

  const hand = grab(jack('vco', 'out'));
  hand.moveOver(jack('out', 'r'));

  expect([state('out', 'r'), state('out', 'l'), state('vco', 'out')]).toEqual([
    'over',
    'target',
    'idle',
  ]);

  hand.dropOn(jack('out', 'r'));
  expect(state('out', 'r')).toBe('idle');
});

test('restores a pulled cable when the gesture is cancelled', () => {
  const { jack, cables } = mountRack();

  grab(jack('out', 'l'));
  window.dispatchEvent(new PointerEvent('pointercancel'));

  expect(cables()).toEqual([toLeft]);
});

test('unplugs an input with the Delete key', () => {
  const { jack, cables } = mountRack();

  jack('out', 'l').dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));

  expect(cables()).toEqual([]);
});
