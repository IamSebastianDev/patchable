import { combined, derived, grain, type Grain } from '@grainular/grains';
import type { ValueFormat } from '@patchable/spec';
import { formatValue } from './format-value.js';

type Options = {
  readonly value: Grain<number>;
  readonly format?: Grain<ValueFormat | undefined> | undefined;
};

const plain = grain<ValueFormat | undefined>(undefined);

/** A value as printed for its control, kept current. */
export const readout = ({ value, format = plain }: Options) =>
  derived(combined([value, format]), ([current, chosen]) => formatValue(current, chosen));
