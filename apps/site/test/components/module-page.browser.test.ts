import { withPageData } from '@grainular/aurora/runtime';
import { html, mount } from '@grainular/nord';
import { grundtonFilter } from '@patchable/modules';
import { describeModule } from '@patchable/ui';
import type { ModuleSpec } from '@patchable/spec';
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@patchable/ui/theme.css';
import '../../src/site.css';
import PointOutParts from '../../src/catalog/point-out-parts.component';
import ModulePage from '../../src/components/module-page.component';

let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  document.body.replaceChildren();
});

const render = (spec: ModuleSpec = grundtonFilter) => {
  const host = document.createElement('div');
  document.body.append(host);
  dispose = withPageData(
    {
      path: '/modules/filter',
      data: { module: spec, filename: 'grundton-filter.json' },
    },
    () => mount(() => html`${ModulePage()}${PointOutParts()}`, { to: host }),
  );
};

const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const shown = () =>
  [...document.querySelectorAll<HTMLElement>('.catalog-mark')]
    .filter((mark) => getComputedStyle(mark).opacity === '1')
    .map((mark) => mark.dataset['mark']);

test('marks on the panel the part whose entry is pointed at or focused', async () => {
  render();
  const { inputs, controls } = describeModule(grundtonFilter);
  const input = inputs[0]!.id;
  const control = controls[0]!.id;
  expect(shown()).toEqual([]);

  await userEvent.hover(find(`[data-ref="${input}"]`));
  await expect.poll(shown).toEqual([input]);

  // On the title, so that no entry is pointed at.
  await userEvent.hover(find('h1'));
  await expect.poll(shown).toEqual([]);

  // A click focuses an entry, which holds while nothing else is pointed at.
  await userEvent.click(find(`[data-ref="${control}"]`));
  await userEvent.hover(find(`[data-ref="${input}"]`));
  await expect.poll(shown).toEqual([input]);
  await userEvent.hover(find('h1'));
  await expect.poll(shown).toEqual([control]);

  // The keyboard goes first, wherever the pointer rests.
  await userEvent.hover(find(`[data-ref="${input}"]`));
  await userEvent.tab();
  const tabbed = document.activeElement?.getAttribute('data-ref');
  await expect.poll(shown).toEqual([tabbed]);
});

const named = (selector: string, key: string) =>
  new Set([...document.querySelectorAll<HTMLElement>(selector)].map((found) => found.dataset[key]));

test('has a mark for every entry of the reference', () => {
  render();
  expect(named('[data-ref]', 'ref')).toEqual(named('[data-mark]', 'mark'));
});

test('shows the creator’s Markdown as a quick reference', () => {
  render({
    ...grundtonFilter,
    manual: '# Patch idea\n\nTry **FM** and ~~noise~~.\n\n<script>alert(1)</script>',
  });
  const manual = find('.site-module-manual');
  expect(manual.querySelector('h1')?.textContent).toBe('Patch idea');
  expect(manual.querySelector('strong')?.textContent).toBe('FM');
  expect(manual.querySelector('del')?.textContent).toBe('noise');
  expect(manual.querySelector('script')).toBeNull();
});

test('omits the quick reference when there is no manual', () => {
  render({ ...grundtonFilter, manual: undefined });
  expect(document.querySelector('.site-module-manual')).toBeNull();
});
