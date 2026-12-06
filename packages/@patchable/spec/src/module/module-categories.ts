/**
 * What a module is for, as the catalog groups it. A closed list keeps modules
 * from drifting apart, one maker's "Utility" beside another's "Utilities".
 */
export const moduleCategories = [
  'Sources',
  'Drums',
  'Sequencers',
  'Clocks',
  'Controllers',
  'Modulation',
  'Filters',
  'Amplifiers',
  'Mixers',
  'Effects',
  'Utilities',
] as const;

export type ModuleCategory = (typeof moduleCategories)[number];
