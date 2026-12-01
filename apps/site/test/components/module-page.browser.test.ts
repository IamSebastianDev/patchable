import { withPageData } from '@grainular/aurora/runtime';
import { html, mount } from '@grainular/nord';
import { grundtonFilter } from '@patchable/modules';
import { describeModule } from '@patchable/ui';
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

const render = () => {
  const host = document.createElement('div');
  document.body.append(host);
  dispose = withPageData(
    {
      path: '/modules/filter',
      data: { module: grundtonFilter, filename: 'grundton-filter.json' },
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

  await userEvent.unhover(find(`[data-ref="${input}"]`));
  find(`[data-ref="${control}"]`).focus();
  await expect.poll(shown).toEqual([control]);
});

const named = (selector: string, key: string) =>
  new Set([...document.querySelectorAll<HTMLElement>(selector)].map((found) => found.dataset[key]));

test('has a mark for every entry of the reference', () => {
  render();
  expect(named('[data-ref]', 'ref')).toEqual(named('[data-mark]', 'mark'));
});
