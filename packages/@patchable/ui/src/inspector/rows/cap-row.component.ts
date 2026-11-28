import type { Grain, WritableGrain } from '@grainular/grains';
import type { Color } from '@patchable/spec';
import { ColorRow } from './color-row.component.js';

type CapRowProps = {
  readonly value: WritableGrain<Color | undefined>;
  /** The colour of the module, whose cap applies while none is picked. */
  readonly of: Grain<Color | undefined>;
};

/** What a part's cap is moulded in. */
export const CapRow = ({ value, of }: CapRowProps) =>
  ColorRow({
    name: 'cap',
    value,
    unset: { title: 'As the module has it', fill: 'bg-knob', of },
  });
