import { DEFAULT_HP, type ModuleSpec } from '@patchable/spec';

/** The same search metadata for a live module and a prerendered catalog entry. */
export const moduleFilterItem = (spec: ModuleSpec) => {
  const { name, label, description, creator, tags = [], height = '3u', hp = DEFAULT_HP } = spec;
  const category = spec.category || 'Uncategorized';

  return {
    name,
    category,
    creator,
    height,
    hp,
    searchable: [name, label, description, creator, category, height, ...tags]
      .join(' ')
      .toLowerCase(),
  };
};

export type ModuleFilterItem = ReturnType<typeof moduleFilterItem>;
