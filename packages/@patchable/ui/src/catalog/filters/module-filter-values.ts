export type ModuleFilterValues = {
  readonly query: string;
  readonly categories: string[];
  readonly heights: string[];
  readonly creator: string;
  readonly hpFrom: number | null;
  readonly hpTo: number | null;
};

export const noFilters: ModuleFilterValues = {
  query: '',
  categories: [],
  heights: [],
  creator: '',
  hpFrom: null,
  hpTo: null,
};
