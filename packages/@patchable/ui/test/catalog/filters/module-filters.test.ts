import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import { oscillator } from '@repository/fixtures';
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { ModuleFilters } from '../../../src/catalog/filters/module-filters.component.js';
import { moduleFilterItem } from '../../../src/catalog/filters/module-filter-item.js';
import { createModuleFilters } from '../../../src/catalog/filters/create-module-filters.js';
import { noFilters } from '../../../src/catalog/filters/module-filter-values.js';
import { matchModules } from '../../../src/catalog/filters/match-modules.js';
import '../../../src/theme/theme.css';

let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  document.body.replaceChildren();
});

const render = () => {
  const items = grain([
    moduleFilterItem({ ...oscillator, name: 'Small', hp: 2, creator: 'A' }),
    moduleFilterItem({ ...oscillator, name: 'Default', hp: undefined, creator: 'B' }),
    moduleFilterItem({ ...oscillator, name: 'Wide', hp: 12, creator: 'A', height: '1u' }),
  ]);
  const filters = createModuleFilters();
  const host = document.createElement('div');
  document.body.append(host);
  dispose = mount(() => ModuleFilters({ items, filters }), { to: host });
  return {
    items,
    filters,
    shown: () =>
      items()
        .filter(matchModules(filters.value()))
        .map(({ name }) => name),
  };
};

const field = (name: string) => document.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
const slide = (name: string, value: number) => {
  field(name).value = String(value);
  field(name).dispatchEvent(new Event('input', { bubbles: true }));
};

test('filters inclusively from and to HP, including the default module width', async () => {
  const { shown, filters } = render();
  await expect.poll(() => field('hpTo').value).toBe('12');
  slide('hpFrom', 2);
  slide('hpTo', 6);
  expect(shown()).toEqual(['Small', 'Default']);
  expect(filters.value()).toMatchObject({ hpFrom: 2, hpTo: 6 });

  const creator = document.querySelector<HTMLSelectElement>('[name="creator"]')!;
  creator.value = 'B';
  creator.dispatchEvent(new Event('input', { bubbles: true }));
  expect(shown()).toEqual(['Default']);
  document.querySelector<HTMLFormElement>('form')!.reset();
  await expect.poll(() => [field('hpFrom').value, field('hpTo').value]).toEqual(['1', '12']);
  expect(filters.value()).toEqual(noFilters);
  expect(shown()).toEqual(['Small', 'Default', 'Wide']);
});

test('stops thumbs at each other and supports native keyboard changes', async () => {
  const { shown } = render();
  await expect.poll(() => field('hpTo').value).toBe('12');
  slide('hpTo', 6);
  slide('hpFrom', 9);
  expect([field('hpFrom').value, field('hpTo').value]).toEqual(['6', '6']);
  expect(shown()).toEqual(['Default']);
  slide('hpTo', 2);
  expect(field('hpTo').value).toBe('6');
  document.querySelector<HTMLButtonElement>('[data-part="catalog-filters-toggle"]')!.click();
  field('hpTo').focus();
  await userEvent.keyboard('{ArrowRight}');
  expect(field('hpTo').value).toBe('7');
});

test('keeps filters out of the toolbar and preserves them after dismissing the popover', async () => {
  const { filters, shown } = render();
  const toggle = document.querySelector<HTMLButtonElement>('[data-part="catalog-filters-toggle"]')!;
  const panel = document.querySelector<HTMLElement>('[data-part="catalog-filters"]')!;
  await expect.poll(() => field('hpTo').value).toBe('12');
  expect(panel.matches(':popover-open')).toBe(false);
  expect(document.querySelector('form')!.getBoundingClientRect().height).toBeLessThan(50);

  toggle.click();
  await expect.poll(() => panel.matches(':popover-open')).toBe(true);
  slide('hpTo', 6);
  expect(shown()).toEqual(['Small', 'Default']);
  expect(toggle.querySelector('.module-filter-count')!.textContent).toBe('1');
  expect(toggle.dataset['active']).toBe('true');
  document.querySelector<HTMLButtonElement>('[data-part="close-filters"]')!.click();
  await expect.poll(() => panel.matches(':popover-open')).toBe(false);
  expect(filters.value().hpTo).toBe(6);

  toggle.click();
  await userEvent.keyboard('{Escape}');
  await expect.poll(() => panel.matches(':popover-open')).toBe(false);
  toggle.click();
  document.querySelector<HTMLButtonElement>('.catalog-clear')!.click();
  expect(filters.value()).toEqual(noFilters);
  expect(toggle.dataset['active']).toBe('false');
});

test('keeps an unrestricted range current when module collections change', async () => {
  const { items, shown } = render();
  await expect.poll(() => field('hpTo').value).toBe('12');
  items.update((all) => [...all, moduleFilterItem({ ...oscillator, name: 'Wider', hp: 20 })]);
  await expect.poll(() => field('hpTo').value).toBe('20');
  expect(shown()).toContain('Wider');
});
