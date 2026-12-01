import { grain } from '@grainular/grains';
import { html, mount } from '@grainular/nord';
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Jack } from '../../src/jack/jack.component.js';
import '../../src/theme/theme.css';

let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  document.body.replaceChildren();
});

test.each(['left', 'right'])(
  'keeps the jack tooltip beside its socket at the %s edge',
  async (side) => {
    const host = document.createElement('div');
    host.style.cssText = `position: fixed; ${side}: 0; top: 100px; width: 100px; height: 100px`;
    document.body.replaceChildren(host);
    dispose = mount(
      () =>
        Jack({
          name: grain('Triangle'),
          dir: 'out',
          module: 'oscillator',
          jack: 'tri',
          style: 'left: 50px; top: 50px',
          state: 'idle',
          patched: grain(false),
          tip: 'Triangle · Signal out\nA soft wave with a few overtones.',
          behaviour: html``,
        }),
      { to: host },
    );
    const socket = host.querySelector('button')!;
    const tip = host.querySelector('[popover]')!;
    await userEvent.hover(socket);
    await expect.poll(() => tip.matches(':popover-open')).toBe(true);
    const control = socket.getBoundingClientRect();
    const box = tip.getBoundingClientRect();
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    expect(box.bottom).toBeGreaterThan(control.top);
    expect(box.top).toBeLessThan(control.bottom);
    expect(box.right <= control.left - 4 || box.left >= control.right + 4).toBe(true);
  },
);
