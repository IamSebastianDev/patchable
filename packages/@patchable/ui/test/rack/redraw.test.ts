import { html, mount } from '@grainular/nord';
import { afterEach, expect, test, vi } from 'vitest';
import { createCamera } from '../../src/canvas/create-camera.js';
import { redrawsAfterZoom } from '../../src/canvas/redraws-after-zoom.directive.js';
import { mountRack } from '../fixtures/mount-rack.js';

afterEach(() => void vi.useRealTimers());

const zoomed = () => document.querySelector<HTMLElement>('[data-part="zoomed"]')!;

// The timers are stood in for, so that nothing hangs on how fast the machine is.
test('marks what is zoomed for a moment once the zoom is done, and not for a pan', async () => {
  const camera = createCamera();
  const host = document.createElement('div');
  document.body.replaceChildren(host);
  mount(() => html`<div data-part="zoomed" ${redrawsAfterZoom(camera)}></div>`, { to: host });
  await expect.poll(zoomed).toBeTruthy();
  const marked = () => zoomed().hasAttribute('data-redraw');
  vi.useFakeTimers();

  camera.pan({ x: 40, y: 0 });
  vi.advanceTimersByTime(1000);
  expect(marked()).toBe(false);

  camera.zoomAt({ x: 0, y: 0 }, 2);
  vi.advanceTimersByTime(199);
  expect(marked()).toBe(false);
  vi.advanceTimersByTime(1);
  expect(marked()).toBe(true);

  // Two frames on, it is let be again.
  vi.advanceTimersToNextFrame();
  vi.advanceTimersToNextFrame();
  expect(marked()).toBe(false);
});

// A hinted layer is stretched when zoomed, and stays blurred until it is let go.
test('lets go of the layer of the rack while it is marked', async () => {
  const { find } = mountRack();
  await expect.poll(() => find('[data-world]')).toBeTruthy();
  const world = find('[data-world]');
  const hint = () => getComputedStyle(world).willChange;
  expect(hint()).toBe('transform');

  world.setAttribute('data-redraw', '');

  expect(hint()).toBe('auto');
});
