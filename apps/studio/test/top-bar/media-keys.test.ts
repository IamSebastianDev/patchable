import { grain } from '@grainular/grains';
import { html, mount } from '@grainular/nord';
import { afterEach, expect, test, vi } from 'vitest';
import { mediaKeys } from '../../src/top-bar/media-keys.directive.js';

const powered = grain(false);
const toggleAll = vi.fn<() => void>(() => powered.set(!powered()));
const host = document.createElement('div');
let unmount = () => {};

const keys = () => {
  powered.set(false);
  toggleAll.mockClear();
  document.body.replaceChildren(host);
  unmount = mount(() => html`<input ${mediaKeys({ powered, toggleAll })} />`, { to: host });
};

const press = (key: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  host.querySelector('input')!.dispatchEvent(event);

  return event.defaultPrevented;
};

afterEach(async () => {
  host.replaceChildren();
  await Promise.resolve();
  unmount();
});

test('toggles with the media key while a field has focus, once per press', () => {
  keys();

  expect(press('MediaPlayPause')).toBe(true);
  expect(powered()).toBe(true);
  press('MediaPlayPause', { repeat: true });
  expect(powered()).toBe(true);
  press('MediaPlayPause');

  expect(powered()).toBe(false);
  expect(toggleAll).toHaveBeenCalledTimes(2);
});

test('plays, pauses and stops without toggling a rack already in that state', () => {
  keys();

  press('MediaPause');
  press('MediaStop');
  expect(toggleAll).not.toHaveBeenCalled();
  press('MediaPlay');
  press('MediaPlay');
  expect(powered()).toBe(true);
  press('MediaPause');
  press('MediaPause');
  expect(powered()).toBe(false);
  press('MediaPlay');
  press('MediaStop');
  press('MediaStop');

  expect(powered()).toBe(false);
  expect(toggleAll).toHaveBeenCalledTimes(4);
});

test('leaves other keys and already claimed events alone', () => {
  keys();

  expect(press('MediaTrackNext')).toBe(false);
  expect(press(' ')).toBe(false);
  host.querySelector('input')!.addEventListener('keydown', (event) => event.preventDefault());
  press('MediaPlayPause');

  expect(toggleAll).not.toHaveBeenCalled();
});

test('lets go of the keys when the bar leaves the page', async () => {
  keys();
  host.replaceChildren();
  await Promise.resolve();
  unmount();

  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'MediaPlayPause' }));

  expect(toggleAll).not.toHaveBeenCalled();
});
