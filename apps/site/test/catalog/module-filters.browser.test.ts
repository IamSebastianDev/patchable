import { withPageData } from '@grainular/aurora/runtime';
import { html, mount } from '@grainular/nord';
import { grundtonOscillator } from '@patchable/modules';
import { afterEach, expect, test, vi } from 'vitest';
import '@patchable/ui/theme.css';
import '@patchable/ui/select.css';
import '../../src/site.css';
import '../../src/components/module-sidebar.css';
import ModuleFilters from '../../src/catalog/module-filters.component';
import ModuleSidebar from '../../src/components/module-sidebar.component';
import Shelf from '../../src/components/shelf.component';

const catalog = {
  items: [
    {
      slug: 'oscillator',
      name: 'Oscillator',
      category: 'Sources',
      creator: 'Grundton',
      height: '3u',
      hp: 12,
      searchable: 'oscillator sound grundton 3u',
    },
    {
      slug: 'utility',
      name: 'Utility',
      category: 'Utilities',
      creator: 'TNY',
      height: '1u',
      hp: 2,
      searchable: 'utility tny 1u',
    },
  ],
};

let dispose: (() => void) | undefined;
const address = location.pathname;
afterEach(() => {
  dispose?.();
  history.replaceState(history.state, '', address);
  document.body.replaceChildren();
});

const render = async () => {
  const host = document.createElement('div');
  document.body.append(host);
  dispose = withPageData(
    {
      path: '/modules',
      data: {
        moduleIndex: catalog,
        modules: catalog.items.map((item) => ({
          slug: item.slug,
          spec: {
            ...grundtonOscillator,
            name: item.name,
            creator: item.creator,
            category: item.category,
            height: item.height,
            hp: item.hp,
          },
        })),
      },
    },
    () =>
      mount(() => html`${ModuleSidebar({ base: '/', filters: ModuleFilters() })}${Shelf()}`, {
        to: host,
      }),
  );
  await vi.waitUntil(() => host.querySelector('input[type="search"]') !== null);
  return host;
};

test('shows each module name and creator in the sidebar and shelf', async () => {
  const host = await render();
  const sidebar = host.querySelector('[data-module="oscillator"] .site-module-link-label')!;
  const card = host.querySelector('.site-shelf [data-module="oscillator"] .site-module-caption')!;
  expect([...sidebar.children].map((element) => element.textContent?.trim())).toEqual([
    'Oscillator',
    'Grundton',
  ]);
  expect([...card.children].slice(0, 2).map((element) => element.textContent?.trim())).toEqual([
    'Oscillator',
    'Grundton',
  ]);
  expect(getComputedStyle(sidebar.querySelector('small')!).display).not.toBe('none');
  expect(getComputedStyle(card.querySelector('small')!).display).not.toBe('none');
});

test('resizes the static shelf and its panel previews independently of filters', async () => {
  const host = await render();
  const size = (value: string) =>
    host.querySelector<HTMLInputElement>(`[data-tile-size="${value}"]`)!;
  const card = host.querySelector<HTMLElement>('.site-module-card')!;
  const panel = card.querySelector<HTMLElement>('.catalog-preview')!;
  const small = panel.getBoundingClientRect().height;
  expect(size('small').checked).toBe(true);
  size('large').click();
  expect(panel.getBoundingClientRect().height).toBeGreaterThan(small);
  expect(host.querySelector('.site-module-card')).toBe(card);
  expect(location.search).toBe('');
  host.querySelector('form')!.reset();
  expect(size('large').checked).toBe(true);
  size('small').click();
  expect(panel.getBoundingClientRect().height).toBeCloseTo(small);
});

test('filters the static list and grid by stylesheet, and clears the native form', async () => {
  const host = await render();
  const form = host.querySelector('form')!;
  const query = form.querySelector<HTMLInputElement>('[name="q"]')!;
  const height = form.querySelector<HTMLInputElement>('[value="1u"]')!;
  const category = form.querySelector<HTMLInputElement>('[value="Utilities"]')!;
  const shown = (selector: string) =>
    [...host.querySelectorAll<HTMLElement>(selector)].filter(
      (element) => getComputedStyle(element).display !== 'none',
    ).length;
  // The shelf's filtered count is painted by the stylesheet over its static text.
  const grid = host.querySelector('.site-module-count')!;
  const count = () => {
    const painted = getComputedStyle(grid, '::after').content;
    return painted === 'none' ? grid.textContent?.trim() : painted;
  };
  const input = (value: string) => {
    query.value = value;
    query.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const empty = host.querySelector<HTMLElement>('.site-module-shelf .site-module-empty')!;

  expect(getComputedStyle(empty).display).toBe('none');
  expect(count()).toBe('2 modules');

  input('  UTILITY  ');
  height.click();
  category.click();
  await expect.poll(() => shown('.site-shelf > li')).toBe(1);
  expect(shown('.site-shelf > li')).toBe(1);
  expect(count()).toBe('"1 of 2"');
  expect(shown('.site-module-group li')).toBe(1);
  expect(shown('.site-module-group')).toBe(1);

  input('missing');
  await expect.poll(() => shown('.site-shelf > li')).toBe(0);
  expect(shown('.site-shelf > li')).toBe(0);
  expect(getComputedStyle(empty).display).toBe('block');

  empty.querySelector('button')!.click();
  await expect.poll(() => shown('.site-shelf > li')).toBe(2);
  expect(shown('.site-shelf > li')).toBe(2);
  expect(count()).toBe('2 modules');
  expect(query.value).toBe('');
  expect(height.checked).toBe(false);
  expect(category.checked).toBe(false);
});

test('restores the filters from the address and keeps it in step', async () => {
  history.replaceState(history.state, '', '?creator=TNY&height=1u');
  const host = await render();
  const form = host.querySelector('form')!;
  const creator = form.querySelector('select')!;
  const query = form.querySelector<HTMLInputElement>('[name="q"]')!;
  const height = form.querySelector<HTMLInputElement>('[value="1u"]')!;
  const shown = () =>
    [...host.querySelectorAll<HTMLElement>('.site-shelf > li')].filter(
      (card) => getComputedStyle(card).display !== 'none',
    ).length;

  await vi.waitFor(() => expect(shown()).toBe(1));
  expect(creator.value).toBe('TNY');
  expect(height.checked).toBe(true);

  creator.value = 'Grundton';
  creator.dispatchEvent(new Event('input', { bubbles: true }));
  await vi.waitFor(() => expect(location.search).toBe('?creator=Grundton&height=1u'));
  expect(shown()).toBe(0);

  form.reset();
  await vi.waitFor(() => expect(location.search).toBe(''));
  expect([creator.value, query.value, height.checked]).toEqual(['', '', false]);
  expect(shown()).toBe(2);
});

test('restores the HP range from the address and filters both the list and shelf', async () => {
  history.replaceState(history.state, '', '?hpFrom=2&hpTo=2');
  const host = await render();
  const form = host.querySelector('form')!;
  const from = form.querySelector<HTMLInputElement>('[name="hpFrom"]')!;
  const to = form.querySelector<HTMLInputElement>('[name="hpTo"]')!;
  const shown = (selector: string) =>
    [...host.querySelectorAll<HTMLElement>(selector)]
      .filter((element) => getComputedStyle(element).display !== 'none')
      .map((element) => element.dataset['module']);

  await expect.poll(() => shown('.site-shelf > li')).toEqual(['utility']);
  expect(shown('.site-module-group li')).toEqual(['utility']);
  expect([from.value, to.value]).toEqual(['2', '2']);
  to.value = '12';
  to.dispatchEvent(new Event('input', { bubbles: true }));
  await expect.poll(() => shown('.site-shelf > li')).toEqual(['oscillator', 'utility']);
  expect(location.search).toBe('?hpFrom=2');
  form.reset();
  await expect.poll(() => location.search).toBe('');
  expect([from.value, to.value]).toEqual(['1', '12']);
});
