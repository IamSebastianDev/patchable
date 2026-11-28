import type { LedBehaviour } from '@patchable/spec';

/** Where a gate turns on when it does not say. */
export const THRESHOLD = 0.5;

type Lamp = {
  readonly level: number;
  readonly behaviour?: LedBehaviour | undefined;
  readonly threshold?: number | undefined;
};

/** An emptied field holds nothing a number can be made of, hence the checks. */
const behaviours: Readonly<Record<LedBehaviour, (lamp: Lamp) => number>> = {
  level: ({ level }) => level,
  // Left with its sign, which says which colour of the two.
  bipolar: ({ level }) => level,
  gate: ({ level, threshold }) =>
    Number(level > (typeof threshold === 'number' ? threshold : THRESHOLD)),
};

/** How lit an LED is for the level of its signal, from 0 to 1. */
export const brightness = (lamp: Lamp) => behaviours[lamp.behaviour || 'level'](lamp);
