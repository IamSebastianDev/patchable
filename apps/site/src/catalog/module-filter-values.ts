export type ModuleFilterValues = {
  query: string;
  categories: string[];
  heights: string[];
  creator: string;
};

export const noFilters: ModuleFilterValues = {
  query: '',
  categories: [],
  heights: [],
  creator: '',
};
