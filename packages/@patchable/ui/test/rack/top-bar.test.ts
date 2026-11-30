import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import { expect, test, vi } from 'vitest';
import '../../src/theme/theme.css';
import type { Theme } from '../../src/top-bar/theme-picker.component.js';
import { TopBar } from '../../src/top-bar/top-bar.component.js';

const part = (name: string) => document.querySelector<HTMLElement>(`[data-part="${name}"]`)!;

/** Mounts a top bar and notes what is asked of it. */
const bar = () => {
  const volume = grain(0.8);
  const theme = grain<Theme>('dark');
  const unsaved = grain(false);
  const powered = grain(false);
  const recording = grain(false);
  const performanceMode = grain(false);
  const hint = grain(true);
  const asked: string[] = [];
  const host = document.createElement('div');
  document.body.replaceChildren(host);
  mount(
    () =>
      TopBar({
        title: grain('Drone'),
        unsaved,
        powered,
        hasSupply: grain(true),
        onPower: () => void asked.push('power'),
        volume,
        onVolume: (level) => volume.set(level),
        recording,
        onRecord: () => void asked.push('record'),
        hint,
        theme,
        onTheme: (next) => theme.set(next),
        onNight: () => void asked.push('night'),
        performanceMode,
        onPerformanceMode: (on) => performanceMode.set(on),
        onReset: () => void asked.push('reset'),
        version: '1.2.3',
        docsUrl: 'https://patchable.test/docs',
      }),
    { to: host },
  );
  return { volume, theme, unsaved, powered, recording, performanceMode, hint, asked };
};

test('names the patch, and marks it while it is not saved', async () => {
  const { unsaved } = bar();
  await expect.poll(() => part('bar-title')?.textContent).toContain('Drone');
  expect(part('bar-unsaved').hidden).toBe(true);

  unsaved.set(true);

  expect(part('bar-unsaved').hidden).toBe(false);
});

test('hints at the power in a popover, which can be closed', async () => {
  bar();
  await expect.poll(() => part('power-hint')?.matches(':popover-open')).toBe(true);

  part('power-hint-close').click();

  expect(part('power-hint').matches(':popover-open')).toBe(false);
});

test('takes the hint away once it is no longer needed', async () => {
  const { hint } = bar();
  await expect.poll(() => part('power-hint')?.matches(':popover-open')).toBe(true);

  hint.set(false);

  expect(part('power-hint').matches(':popover-open')).toBe(false);
});

test('switches the power, and mutes and unmutes at the volume it had', async () => {
  const { volume, asked } = bar();
  await expect.poll(() => part('master-power')).toBeTruthy();

  part('master-power').click();
  part('mute').click();
  expect(volume()).toBe(0);
  part('mute').click();

  expect([asked, volume()]).toEqual([['power'], 0.8]);
});

test.each(['system', 'light', 'dark', 'night'] as const)(
  'picks the %s theme in a popover, which then closes and shows it',
  async (name) => {
    const { theme } = bar();
    await expect.poll(() => part('theme-open')).toBeTruthy();
    const choice = document.querySelector<HTMLElement>(`[data-theme-choice="${name}"]`)!;
    const popover = choice.closest<HTMLElement>('[popover]')!;
    const icon = part('theme-open').querySelector<HTMLElement>(`[data-theme-icon="${name}"]`)!;
    expect(popover.checkVisibility()).toBe(false);

    part('theme-open').click();
    expect(popover.matches(':popover-open')).toBe(true);
    choice.click();

    expect(popover.matches(':popover-open')).toBe(false);
    expect(theme()).toBe(name);
    await expect.poll(() => [choice.dataset['chosen'], icon.hidden]).toEqual(['true', false]);
  },
);

test('resets only once confirmed', async () => {
  const { asked } = bar();
  await expect.poll(() => part('settings')).toBeTruthy();

  part('settings').click();
  await vi.waitUntil(() => part('reset-data'));
  part('reset-data').click();
  expect(asked).toEqual([]);
  await vi.waitUntil(() => document.querySelector('[data-answer="confirm"]'));
  document.querySelector<HTMLElement>('[data-answer="confirm"]')!.click();

  await expect.poll(() => asked).toEqual(['reset']);
  document.querySelector('dialog')?.close();
});

test('opens the volume in a popover of its own, apart from mute', async () => {
  const { volume } = bar();
  await expect.poll(() => part('volume-open')).toBeTruthy();
  const popover = () => part('volume').closest<HTMLElement>('[popover]')!;
  expect(popover().matches(':popover-open')).toBe(false);

  part('volume-open').click();

  expect(popover().matches(':popover-open')).toBe(true);
  expect(volume()).toBe(0.8);
});

test('records only while powered, and shows that it does', async () => {
  const { powered, recording, asked } = bar();
  await expect.poll(() => part('record')).toBeTruthy();
  const button = part('record');
  expect(button.matches(':disabled')).toBe(true);

  powered.set(true);
  await expect.poll(() => button.matches(':disabled')).toBe(false);
  button.click();
  recording.set(true);

  expect(asked).toEqual(['record']);
  await expect.poll(() => button.dataset['recording']).toBe('true');
});

const pressM = (target: Element, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', bubbles: true, ...init }));

test('mutes and unmutes with M, but not while typing or with Cmd', async () => {
  const { volume } = bar();
  await expect.poll(() => part('mute')).toBeTruthy();
  const field = document.body.appendChild(document.createElement('input'));

  pressM(field);
  pressM(document.body, { metaKey: true });
  expect(volume()).toBe(0.8);
  pressM(document.body);
  expect(volume()).toBe(0);
  pressM(part('mute'), { key: 'M' });

  expect(volume()).toBe(0.8);
});

test('asks for the night with N', async () => {
  const { asked } = bar();
  await expect.poll(() => part('theme-open')).toBeTruthy();

  document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', bubbles: true }));

  expect(asked).toEqual(['night']);
});

test('moves the volume slider on mute, also after it was moved by hand', async () => {
  const { volume } = bar();
  await expect.poll(() => part('volume')).toBeTruthy();
  const slider = part('volume');
  if (!(slider instanceof HTMLInputElement)) throw new Error('No volume slider.');
  slider.value = '0.5';
  slider.dispatchEvent(new Event('input', { bubbles: true }));
  expect(volume()).toBe(0.5);

  part('mute').click();

  await expect.poll(() => slider.value).toBe('0');
});

test('says in the settings which version is running', async () => {
  bar();
  await expect.poll(() => part('settings')).toBeTruthy();

  part('settings').click();

  await expect.poll(() => part('version')?.textContent).toBe('Version 1.2.3');
  document.querySelector('dialog')?.close();
});

test('turns performance mode on and off in the settings', async () => {
  const { performanceMode } = bar();
  await expect.poll(() => part('settings')).toBeTruthy();

  part('settings').click();
  await vi.waitUntil(() => part('performance-mode'));
  part('performance-mode').click();
  expect(performanceMode()).toBe(true);
  part('performance-mode').click();

  expect(performanceMode()).toBe(false);
});
