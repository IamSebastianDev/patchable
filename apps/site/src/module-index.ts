import { moduleHeights } from '@patchable/spec';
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
      searchable: v.string(),
    }),
  ),
});

/** The site's module links and search metadata, without any panel definitions. */
export const moduleIndex = (modules: ReturnType<typeof readModules>) => {
  const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

  return modules
    .map(({ slug, spec }) => {
      const { name, label, description, creator, tags = [], height = '3u' } = spec;
      const category = spec.category || 'Uncategorized';

      return {
        slug,
        name,
        category,
        creator,
        height,
        searchable: [name, label, description, creator, category, height, ...tags]
          .join(' ')
          .toLowerCase(),
      };
    })
    .toSorted((a, b) => collator.compare(a.name, b.name));
};
