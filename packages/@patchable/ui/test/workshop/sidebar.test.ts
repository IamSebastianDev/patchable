import { beforeEach, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { sidebarFolded } from '../../src/sidebar/sidebar-folded.js';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const shown = (nodes: HTMLElement[]) =>
  nodes.filter((node) => !node.hidden).map((node) => node.dataset['panel']);

const right = (element: Element) => element.getBoundingClientRect().right;
const section = (name: string) => document.querySelector<HTMLElement>(`[data-section="${name}"]`)!;

// One for the whole app, so it would carry over from test to test.
beforeEach(() => sidebarFolded.set(false));

test('shows one section at a time, picked on the rail', () => {
  const { all } = mountWorkshop();
  expect(shown(all('[data-panel]'))).toEqual(['properties']);

  section('source').click();

  expect(shown(all('[data-panel]'))).toEqual(['source']);
});

test.each(['handle', 'pad', 'layer'])(
  'turns to Properties on a double click on a part’s %s, not on a single one',
  (kind) => {
    const { all, find, press } = mountWorkshop();
    const part = find(`[data-${kind}="tune"]`);
    section('design').click();

    press(part);
    part.click();
    expect(shown(all('[data-panel]'))).toEqual(['design']);

    part.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(shown(all('[data-panel]'))).toEqual(['properties']);
  },
);

test('keeps what was folded when coming back to a section', () => {
  mountWorkshop();
  section('design').click();
  const parts = document.querySelector<HTMLDetailsElement>('[data-group="Parts"]')!;
  parts.open = false;

  section('source').click();
  section('design').click();

  expect(document.querySelector('[data-group="Parts"]')).toBe(parts);
  expect(parts.open).toBe(false);
});

test('counts the problems on the rail', () => {
  const { editor } = mountWorkshop();
  expect(section('source').textContent?.trim()).toBe('');

  editor.model().name.set('');

  expect(section('source').textContent?.trim()).toBe('1');
});

test('draws its icons', () => {
  mountWorkshop();

  expect(section('design').querySelector('svg')).toBeInstanceOf(SVGElement);
});

test('keeps the rail on the right edge', async () => {
  await page.viewport(1280, 800);
  const { part } = mountWorkshop();
  section('design').click();
  const rail = section('design').closest('nav')!;

  expect(right(rail)).toBe(right(part('aside')));
  expect(rail.getBoundingClientRect().left).toBeGreaterThanOrEqual(
    right(document.querySelector('[data-panel="design"]')!),
  );
});

test('folds into the rail on the section in sight, and back on any', async () => {
  // Wide enough for the sidebar to stand beside the canvas.
  await page.viewport(1280, 800);
  const { part, find } = mountWorkshop();
  const wide = part('aside').offsetWidth;

  section('properties').click();

  const rail = section('properties').closest('nav')!;
  expect(part('aside').offsetWidth).toBeLessThan(wide);
  expect(find('[data-panel="properties"]').checkVisibility()).toBe(false);
  expect(right(rail)).toBe(right(part('aside')));
  expect(section('properties').dataset['shown']).toBe('false');

  section('layers').click();

  expect(part('aside').offsetWidth).toBe(wide);
  expect(find('[data-panel="layers"]').checkVisibility()).toBe(true);
});

test('lays the rail flat under the canvas, and folds down to it', async () => {
  await page.viewport(800, 800);
  const { part, find } = mountWorkshop();
  const rail = section('properties').closest('nav')!;
  const tall = part('aside').offsetHeight;
  expect(rail.offsetWidth).toBe(part('aside').offsetWidth);
  expect(rail.getBoundingClientRect().top).toBeGreaterThanOrEqual(
    find('[data-panel="properties"]').parentElement!.getBoundingClientRect().bottom,
  );

  section('properties').click();

  expect(part('aside').offsetHeight).toBeLessThan(tall);
  expect(part('aside').offsetHeight).toBeLessThan(60);
});

test('unfolds for the properties of a double clicked part', () => {
  const { part, find } = mountWorkshop();
  section('properties').click();

  find('[data-handle="tune"]').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));

  expect(part('aside').dataset['folded']).toBe('false');
});
