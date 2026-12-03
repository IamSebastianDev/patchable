import { grain } from '@grainular/grains';
import { html, mount } from '@grainular/nord';
import { createModel } from '@patchable/editor';
import { manifests } from '@patchable/nodes';
import { oscillator } from '@repository/fixtures';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { controlView } from '../../src/control/control-view.js';
import { designHost } from '../../src/control/design-host.js';
import { hoverHints } from '../../src/shared/hover-hints.js';
import '../../src/theme/theme.css';

const controls = [
  {
    kind: 'knob',
    id: 'tune',
    name: 'Pitch',
    description: 'Sets the pitch.',
    min: 20,
    max: 2000,
    default: 440,
  },
  { kind: 'button', id: 'hit', name: 'Trigger', description: 'Starts a note.' },
] as const;

const shown = (element: Element) => element.matches(':popover-open') && element.checkVisibility();

afterEach(() => hoverHints.tooltips.set(true));

const setup = () => {
  const model = createModel({
    spec: { ...oscillator, controls: [...controls], nodes: [], wires: [] },
    manifests,
  });
  const knob = model.controls().find((control) => control.kind === 'knob')!;
  const button = model.controls().find((control) => control.kind === 'button')!;
  if (knob.kind !== 'knob' || button.kind !== 'button') throw new Error('Controls missing');
  const onDown = vi.fn<() => void>();
  const onUp = vi.fn<() => void>();
  const host = { ...designHost, push: () => ({ down: grain(false), onDown, onUp }) };
  const root = document.createElement('main');
  document.body.replaceChildren(root);
  mount(
    () => html`
      ${controlView('knob', { control: knob, at: grain({ x: 80, y: 80 }), host })}
      ${controlView('button', { control: button, at: grain({ x: 180, y: 80 }), host })}
    `,
    { to: root },
  );
  return { root, onDown, onUp, knob, button };
};

test('shows a knob’s name and description with its editable value', async () => {
  const { root, knob } = setup();
  const dial = root.querySelector<HTMLElement>('[data-part="knob-dial"]')!;
  const input = root.querySelector<HTMLInputElement>('[data-part="knob-value"]')!;
  const popover = input.closest('[popover]')!;
  expect(shown(popover)).toBe(false);
  await userEvent.hover(dial);
  await expect.poll(() => shown(popover)).toBe(true);
  expect(popover.textContent).toContain('Pitch');
  expect(popover.textContent).toContain('Sets the pitch.');
  await userEvent.fill(input, '880');
  await userEvent.keyboard('{Enter}');
  expect(knob.default()).toBe(880);
});

test('shows a button hint without interfering with pressing it', async () => {
  const { root, onDown, onUp, button } = setup();
  const control = root.querySelector<HTMLElement>('[data-part="button"]')!;
  const popover = control.querySelector<HTMLElement>('[popover]')!;
  await userEvent.hover(control);
  await expect.poll(() => shown(popover)).toBe(true);
  expect(popover.textContent).toContain('Trigger');
  expect(popover.textContent).toContain('Starts a note.');
  await userEvent.click(control);
  expect(onDown).toHaveBeenCalledOnce();
  expect(onUp).toHaveBeenCalledOnce();
  button.description.set(undefined);
  expect(popover.querySelector('.control-hint-description')?.textContent).toBe('');
  button.name.set(undefined);
  expect(popover.querySelector('.control-hint-name')?.textContent).toBe('hit');
});

test('opens a button hint when focused and dismisses it on blur', async () => {
  const { root } = setup();
  const control = root.querySelector<HTMLElement>('[data-part="button"]')!;
  const popover = control.querySelector<HTMLElement>('[popover]')!;
  await userEvent.unhover(control);
  control.focus();
  await expect.poll(() => shown(popover)).toBe(true);
  control.blur();
  await expect.poll(() => shown(popover)).toBe(false);
});

test('disables hints already open and keeps button presses working', async () => {
  const { root, onDown, onUp } = setup();
  const control = root.querySelector<HTMLElement>('[data-part="button"]')!;
  const popover = control.querySelector<HTMLElement>('[popover]')!;
  await userEvent.hover(control);
  await expect.poll(() => shown(popover)).toBe(true);

  hoverHints.tooltips.set(false);
  expect(shown(popover)).toBe(false);
  control.focus();
  expect(shown(popover)).toBe(false);
  await userEvent.click(control);
  expect(onDown).toHaveBeenCalledOnce();
  expect(onUp).toHaveBeenCalledOnce();
});
