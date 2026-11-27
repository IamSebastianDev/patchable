import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import { expect, test } from 'vitest';
import { Rotary } from '../../src/switch/rotary.component.js';

test('turns through discrete options with keys and a drag', () => {
  const chosen = grain(0);
  const options = grain(['sine', 'triangle', 'sawtooth', 'square']);
  const position = grain(0);
  const host = document.createElement('div');
  document.body.replaceChildren(host);
  mount(
    () =>
      Rotary({
        throwAt: position,
        options,
        labels: grain<string[] | undefined>(undefined),
        style: grain(''),
        select: (index) => {
          chosen.set(index);
          position.set(index / 3);
        },
      }),
    { to: host },
  );
  const dial = host.querySelector('button')!;
  dial.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
  expect(chosen()).toBe(1);
  dial.dispatchEvent(new PointerEvent('pointerdown', { clientY: 180, bubbles: true }));
  window.dispatchEvent(new PointerEvent('pointermove', { clientY: 60, bubbles: true }));
  window.dispatchEvent(new PointerEvent('pointerup', { clientY: 60, bubbles: true }));
  expect(chosen()).toBe(3);
  expect(host.querySelector('output')!.textContent?.trim()).toBe('square');
});
