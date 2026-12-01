import { renderToString } from '@grainular/nord';
import { standardModules } from '@patchable/modules';
import { expect, test } from 'vitest';
import '../../src/theme/theme.css';
import { ModulePreview } from '../../src/catalog/module-preview.component.js';

type Spec = (typeof standardModules)[number];

/** What a static page is given, which no script puts right afterwards. */
const written = (spec: Spec) => {
  document.body.innerHTML = renderToString(() => ModulePreview({ spec }));

  return [...document.querySelectorAll('.led')];
};

// An LED behind printing is meant to be unseen: it is the printing that lights.
const bare = ({ controls }: Spec) =>
  controls.every((control) => control.kind !== 'led' || !control.behind);

test('shows every lamp of a module drawn into a static page', () => {
  const unseen = standardModules
    .filter(bare)
    .filter((spec) => written(spec).some((lamp) => getComputedStyle(lamp).display === 'none'))
    .map(({ name }) => name);

  expect(unseen).toEqual([]);
});
