import type { LedBehaviour } from '@patchable/spec';

/** Where a gate turns on when it does not say. */
export const THRESHOLD = 0.5;

type Lamp = {
  readonly level: number;
  readonly behaviour?: LedBehaviour | undefined;
  readonly threshold?: number | undefined;
};

/** An emptied field holds something that is not a number, hence `??` after it. */
const behaviours: Readonly<Record<LedBehaviour, (lamp: Lamp) => number>> = {
  level: ({ level }) => level,
  gate: ({ level, threshold }) =>
    Number(level > (typeof threshold === 'number' ? threshold : THRESHOLD)),
};

/** How lit an LED is for the level of its signal, from 0 to 1. */
export const brightness = (lamp: Lamp) => behaviours[lamp.behaviour || 'level'](lamp);
