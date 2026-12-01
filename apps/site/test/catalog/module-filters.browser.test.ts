import { withPageData } from '@grainular/aurora/runtime';
import { html, mount } from '@grainular/nord';
import { grundtonOscillator } from '@patchable/modules';
import { afterEach, expect, test, vi } from 'vitest';
import '@patchable/ui/theme.css';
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
      category: 'Sound',
      height: '3u',
      searchable: 'oscillator sound grundton 3u',
    },
    {
      slug: 'utility',
      name: 'Utility',
      category: 'Utility',
      height: '1u',
      searchable: 'utility grundton 1u',
    },
  ],
};

let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  document.body.replaceChildren();
});

test('filters the static list and grid by stylesheet, and clears the native form', async () => {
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
            category: item.category,
            height: item.height,
          },
        })),
      },
    },
    () =>
      mount(
        () =>
          html`${ModuleSidebar({ base: '/', filters: ModuleFilters({ base: '/' }) })}${Shelf()}`,
        { to: host },
      ),
  );
  await vi.waitUntil(() => host.querySelector('input[type="search"]') !== null);
  const form = host.querySelector('form')!;
  const query = form.querySelector<HTMLInputElement>('[name="query"]')!;
  const height = form.querySelector<HTMLInputElement>('[value="1u"]')!;
  const category = form.querySelector<HTMLInputElement>('[value="Utility"]')!;
  const shown = (selector: string) =>
    [...host.querySelectorAll<HTMLElement>(selector)].filter(
      (element) => getComputedStyle(element).display !== 'none',
    ).length;
  // The grid's filtered count is painted by the stylesheet over its static text.
  const sidebar = host.querySelector('form output')!;
  const grid = host.querySelector('.site-module-count')!;
  const counts = () => {
    const painted = getComputedStyle(grid, '::after').content;
    return [sidebar.textContent, painted === 'none' ? grid.textContent.trim() : painted];
  };
  const input = (value: string) => {
    query.value = value;
    query.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const empty = host.querySelector<HTMLElement>('.site-module-shelf .site-module-empty')!;

  expect(getComputedStyle(empty).display).toBe('none');

  input('  GRUNDTON  ');
  height.click();
  category.click();
  await vi.waitFor(() => expect(counts()).toEqual(['1 of 2', '"1 of 2"']));
  expect(shown('.site-shelf > li')).toBe(1);
  expect(shown('.site-module-group li')).toBe(1);
  expect(shown('.site-module-group')).toBe(1);

  input('missing');
  await vi.waitFor(() => expect(counts()).toEqual(['0 of 2', '"0 of 2"']));
  expect(shown('.site-shelf > li')).toBe(0);
  expect(getComputedStyle(empty).display).toBe('block');

  empty.querySelector('button')!.click();
  await vi.waitFor(() => expect(counts()).toEqual(['2 modules', '2 modules']));
  expect(shown('.site-shelf > li')).toBe(2);
  expect(query.value).toBe('');
  expect(height.checked).toBe(false);
  expect(category.checked).toBe(false);
});
