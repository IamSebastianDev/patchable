import { moduleHeights } from '@patchable/spec';
import { moduleFilterItem } from '@patchable/ui';
import * as v from 'valibot';
import type { readModules } from './read-modules';

export type ModuleIndexItem = v.InferOutput<typeof ModuleIndexSchema>['items'][number];

export const ModuleIndexSchema = v.object({
  selected: v.optional(v.string()),
  items: v.array(
    v.object({
      slug: v.string(),
      name: v.string(),
      category: v.string(),
      creator: v.pipe(v.string(), v.minLength(1)),
      height: v.picklist(moduleHeights),
      hp: v.number(),
      searchable: v.string(),
    }),
  ),
});

/** The site's module links and search metadata, without any panel definitions. */
export const moduleIndex = (modules: ReturnType<typeof readModules>) => {
  const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

  return modules
    .map(({ slug, spec }) => ({ slug, ...moduleFilterItem(spec) }))
    .toSorted((a, b) => collator.compare(a.name, b.name));
};
