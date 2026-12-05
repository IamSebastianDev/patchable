import { mount } from '@grainular/nord';
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { App } from '../../src/app.component.js';
import { photoMode } from '../../src/state/photo-mode.js';
import '@patchable/ui/theme.css';

let dispose: (() => void) | undefined;
const visible = (element: Element) => element.checkVisibility({ visibilityProperty: true });

afterEach(() => {
  if (photoMode.active()) photoMode.toggle();
  dispose?.();
  document.body.replaceChildren();
});

test('hides and restores the rack interface with the camera button and C', async () => {
  const host = document.createElement('div');
  document.body.replaceChildren(host);
  dispose = mount(App, { to: host });
  const button = host.querySelector<HTMLButtonElement>('[data-part="photo-mode"]')!;
  await expect.poll(() => host.querySelector('[data-part="stage"]')).not.toBeNull();
  const stage = host.querySelector<HTMLElement>('[data-part="stage"]')!;
  const chrome = [...host.querySelectorAll<HTMLElement>('[data-chrome], .case-side')];

  await userEvent.click(button);

  await expect.poll(() => chrome.some(visible)).toBe(false);
  expect(visible(stage)).toBe(true);

  await userEvent.keyboard('c');

  await expect.poll(() => chrome.every(visible)).toBe(true);

  await userEvent.keyboard('c');
  await expect.poll(() => chrome.some(visible)).toBe(false);
  await userEvent.keyboard('c');
  await expect.poll(() => chrome.every(visible)).toBe(true);
});
