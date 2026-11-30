// Types what the Chrome protocol session takes.
/// <reference types="@vitest/browser-playwright" />
import { grain } from '@grainular/grains';
import { afterEach, expect, test } from 'vitest';
import { cdp } from 'vitest/browser';
import { showTheme } from '../../src/state/show-theme.js';
import type { Preferences } from '../../src/storage/preferences-schema.js';

const liked = (theme: Preferences['theme']) => ({
  theme: grain(theme),
  night: grain(false),
});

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
  stop = showTheme(liked('system'));
  expect(shown()).toBe('light');

  await system('dark');

  await expect.poll(shown).toBe('dark');
});

test('holds to a picked theme, and is dark at night', async () => {
  await system('dark');
  const picked = liked('light');
  stop = showTheme(picked);
  expect(shown()).toBe('light');

  picked.night.set(true);

  await expect.poll(shown).toBe('dark');
});
