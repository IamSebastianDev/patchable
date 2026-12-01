import type { ModuleIndexItem } from '../module-index';
import { countLabel } from './count-label';
import { matchModules } from './match-modules';
import type { ModuleFilterValues } from './module-filter-values';

const hide = (selectors: string[]) =>
  selectors.length ? `${selectors.join(',\n')} { display: none !important; }` : '';

/**
 * The filtered catalog as CSS, so the prerendered list and grid never need
 * JavaScript of their own. `!important` lets these rules beat whatever display
 * a card or row was laid out with.
 */
export const filterRules = (items: ModuleIndexItem[], filters: ModuleFilterValues) => {
  const match = matchModules(filters);
  const shown = items.filter(match);
  if (shown.length === items.length) return '';

  const categories = new Set(shown.map(({ category }) => category));
  const emptied = new Set(
    items.map(({ category }) => category).filter((category) => !categories.has(category)),
  );

  return [
    hide(items.filter((item) => !match(item)).map(({ slug }) => `[data-module="${slug}"]`)),
    hide([...emptied].map((category) => `[data-category="${CSS.escape(category)}"]`)),
    // The grid's count is static markup; the filtered one is painted over it.
    '.site-module-count > span { display: none; }',
    `.site-module-count::after { content: "${countLabel(shown.length, items.length)}"; }`,
    shown.length ? '' : '.site-module-empty { display: block !important; }',
  ].join('\n');
};
