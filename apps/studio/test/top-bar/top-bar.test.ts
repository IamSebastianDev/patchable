import { mount } from '@grainular/nord';
import '@patchable/ui/theme.css';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { version } from '../../package.json';
import { database } from '../../src/state/database.js';
import { preferences } from '../../src/state/preferences.js';
import { rack } from '../../src/state/rack.js';
import { resetData } from '../../src/state/reset-data.js';
import { themeChoice } from '../../src/state/theme-choice.js';
import { TopBar } from '../../src/top-bar/top-bar.component.js';

// Powering the real rack would be heard, so these stand in for what it would say
// and do, and a test sets them as audio would.
const audio = await vi.hoisted(async () => {
  const { grain } = await import('@grainular/grains');

  return { powered: grain(false), recording: grain(false) };
});
vi.mock('../../src/state/rack.js', async (original) => {
  const real = await original<typeof import('../../src/state/rack.js')>();

  return {
    rack: {
      ...real.rack,
      ...audio,
      toggleAll: vi.fn<() => void>(),
      toggleRecording: vi.fn<() => void>(),
    },
  };
});
vi.mock('../../src/state/reset-data.js', async (original) => ({
  ...(await original<typeof import('../../src/state/reset-data.js')>()),
  resetData: vi.fn<() => Promise<void>>(),
}));

const part = (name: string) => document.querySelector<HTMLElement>(`[data-part="${name}"]`)!;

const press = (key: string) =>
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

const host = document.createElement('div');
let unmount = () => {};

/** Mounts the top bar into the page. */
const bar = () => {
  document.body.replaceChildren(host);
  unmount = mount(TopBar, { to: host });
};

// Every bar works the same state, so the last must let go of its shortcuts. Nørd
// hears a moment later that it left the page; only then is it unmounted.
afterEach(async () => {
  host.replaceChildren();
  await Promise.resolve();
  unmount();
});

beforeEach(() => {
  preferences.volume.set(0.8);
  preferences.theme.set('dark');
  preferences.night.set(false);
  preferences.performanceMode.set(false);
  preferences.tooltips.set(true);
  preferences.hoverOverlays.set(true);
  preferences.heard.set(false);
  audio.powered.set(false);
  audio.recording.set(false);
  vi.clearAllMocks();
});

test('names the patch, and marks it while it is not saved', async () => {
  bar();
  await expect.poll(() => part('bar-title')?.textContent).toContain('INTRO');
  expect(part('bar-unsaved').hidden).toBe(true);

  rack.setCableColor('teal');

  await expect.poll(() => part('bar-unsaved').hidden).toBe(false);
});

test('hints at the power in a popover, which can be closed', async () => {
  bar();
  await expect.poll(() => part('power-hint')?.matches(':popover-open')).toBe(true);

  part('power-hint-close').click();

  expect(part('power-hint').matches(':popover-open')).toBe(false);
});

test('takes the hint away once it is no longer needed', async () => {
  bar();
  await expect.poll(() => part('power-hint')?.matches(':popover-open')).toBe(true);

  preferences.heard.set(true);

  expect(part('power-hint').matches(':popover-open')).toBe(false);
});

test('switches the power, and mutes and unmutes at the volume it had', async () => {
  bar();
  await expect.poll(() => part('master-power')).toBeTruthy();

  part('master-power').click();
  part('mute').click();
  expect(preferences.volume()).toBe(0);
  part('mute').click();

  expect(rack.toggleAll).toHaveBeenCalledOnce();
  expect(preferences.volume()).toBe(0.8);
});

test.each(['system', 'light', 'dark', 'night'] as const)(
  'picks the %s theme in a popover, which then closes and shows it',
  async (name) => {
    bar();
    await expect.poll(() => part('theme-open')).toBeTruthy();
    const choice = document.querySelector<HTMLElement>(`[data-theme-choice="${name}"]`)!;
    const popover = choice.closest<HTMLElement>('[popover]')!;
    const icon = part('theme-open').querySelector<HTMLElement>(`[data-theme-icon="${name}"]`)!;
    expect(popover.checkVisibility()).toBe(false);

    part('theme-open').click();
    expect(popover.matches(':popover-open')).toBe(true);
    choice.click();

    expect(popover.matches(':popover-open')).toBe(false);
    expect(themeChoice.theme()).toBe(name);
    await expect.poll(() => [choice.dataset['chosen'], icon.hidden]).toEqual(['true', false]);
  },
);

test('resets only once confirmed', async () => {
  bar();
  await expect.poll(() => part('settings')).toBeTruthy();

  part('settings').click();
  await vi.waitUntil(() => part('reset-data'));
  part('reset-data').click();
  expect(resetData).not.toHaveBeenCalled();
  await vi.waitUntil(() => document.querySelector('[data-answer="confirm"]'));
  document.querySelector<HTMLElement>('[data-answer="confirm"]')!.click();

  await expect.poll(() => vi.mocked(resetData).mock.calls.length).toBe(1);
  document.querySelector('dialog')?.close();
});

test('opens the volume in a popover of its own, apart from mute', async () => {
  bar();
  await expect.poll(() => part('volume-open')).toBeTruthy();
  const popover = () => part('volume').closest<HTMLElement>('[popover]')!;
  expect(popover().matches(':popover-open')).toBe(false);

  part('volume-open').click();

  expect(popover().matches(':popover-open')).toBe(true);
  expect(preferences.volume()).toBe(0.8);
});

test('records only while powered, and shows that it does', async () => {
  bar();
  await expect.poll(() => part('record')).toBeTruthy();
  const button = part('record');
  expect(button.matches(':disabled')).toBe(true);

  audio.powered.set(true);
  await expect.poll(() => button.matches(':disabled')).toBe(false);
  button.click();
  audio.recording.set(true);

  expect(rack.toggleRecording).toHaveBeenCalledOnce();
  await expect.poll(() => button.dataset['recording']).toBe('true');
});

const pressM = (target: Element, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', bubbles: true, ...init }));

test('mutes and unmutes with M, but not while typing or with Cmd', async () => {
  bar();
  await expect.poll(() => part('mute')).toBeTruthy();
  const field = document.body.appendChild(document.createElement('input'));

  pressM(field);
  pressM(document.body, { metaKey: true });
  expect(preferences.volume()).toBe(0.8);
  pressM(document.body);
  expect(preferences.volume()).toBe(0);
  pressM(part('mute'), { key: 'M' });

  expect(preferences.volume()).toBe(0.8);
});

test('goes into the night with N, and back to the theme there was', async () => {
  bar();
  await expect.poll(() => part('theme-open')).toBeTruthy();

  press('n');
  expect(themeChoice.theme()).toBe('night');
  press('n');

  expect(themeChoice.theme()).toBe('dark');
});

test('moves the volume slider on mute, also after it was moved by hand', async () => {
  bar();
  await expect.poll(() => part('volume')).toBeTruthy();
  const slider = part('volume');
  if (!(slider instanceof HTMLInputElement)) throw new Error('No volume slider.');
  slider.value = '0.5';
  slider.dispatchEvent(new Event('input', { bubbles: true }));
  expect(preferences.volume()).toBe(0.5);

  part('mute').click();

  await expect.poll(() => slider.value).toBe('0');
});

test('says in the settings which version is running', async () => {
  bar();
  await expect.poll(() => part('settings')).toBeTruthy();

  part('settings').click();

  await expect.poll(() => part('version')?.textContent).toBe(`Version ${version} · abc123`);
  document.querySelector('dialog')?.close();
});

test('turns performance mode on and off in the settings', async () => {
  bar();
  await expect.poll(() => part('settings')).toBeTruthy();

  part('settings').click();
  await vi.waitUntil(() => part('performance-mode'));
  part('performance-mode').click();
  expect(preferences.performanceMode()).toBe(true);
  part('performance-mode').click();

  expect(preferences.performanceMode()).toBe(false);
  document.querySelector('dialog')?.close();
});

test.each([
  ['tooltips', 'tooltips'],
  ['hover-overlays', 'hoverOverlays'],
] as const)('remembers the %s setting after the settings dialog closes', async (partName, name) => {
  const setting = () => document.querySelector<HTMLInputElement>(`[data-part="${partName}"]`)!;
  bar();
  await expect.poll(() => part('settings')).toBeTruthy();
  part('settings').click();
  await vi.waitUntil(() => part(partName));
  expect(setting().checked).toBe(true);

  part(partName).click();
  expect(preferences[name]()).toBe(false);
  await expect.poll(() => database.get('state', 'preferences')).toMatchObject({ [name]: false });
  document.querySelector('dialog')?.close();
  part('settings').click();
  await vi.waitUntil(() => part(partName));
  expect(setting().checked).toBe(false);

  part(partName).click();
  expect(preferences[name]()).toBe(true);
  document.querySelector('dialog')?.close();
});
