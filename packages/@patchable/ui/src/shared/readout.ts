import { derived, type Grain } from '@grainular/grains';

/** A value as printed below its control, to three figures. */
export const readout = (value: Grain<number>) =>
  derived(value, (current) =>
    Number.isFinite(current) ? String(Number(current.toPrecision(3))) : '',
  );
