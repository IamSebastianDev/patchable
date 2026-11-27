import { supplyOf } from './supply-of.js';

/** The supplies there are, smallest first. A new rack comes with that one. */
export const supplies = [
  supplyOf({ name: 'Supply S', capacity: 200, headers: 12, hp: 8 }),
  supplyOf({ name: 'Supply M', capacity: 500, headers: 24, hp: 12 }),
  supplyOf({ name: 'Supply L', capacity: 1200, headers: 48, hp: 16 }),
] as const;
