// Types what the Chrome protocol session takes.
/// <reference types="@vitest/browser-playwright" />
import { grain } from '@grainular/grains';
import { afterEach, expect, test } from 'vitest';
import { cdp } from 'vitest/browser';
import { showTheme } from '../../src/state/show-theme.js';
import type { Preferences } from '../../src/storage/preferences-schema.js';

/** Has the browser say what the system's colour scheme is. */
const system = (scheme: 'light' | 'dark') =>
  cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-color-scheme', value: scheme }],
  });

const shown = () => document.documentElement.dataset['theme'];
let stop = () => {};

afterEach(() => stop());

test('follows the system while it is open', async () => {
  await system('light');
  stop = showTheme(grain({ theme: 'system' }));
  expect(shown()).toBe('light');

  await system('dark');

  await expect.poll(shown).toBe('dark');
});

test('holds to a picked theme, and is dark at night', async () => {
  await system('dark');
  const liked = grain<Pick<Preferences, 'theme' | 'night'>>({ theme: 'light' });
  stop = showTheme(liked);
  expect(shown()).toBe('light');

  liked.set({ theme: 'light', night: true });

  await expect.poll(shown).toBe('dark');
});
