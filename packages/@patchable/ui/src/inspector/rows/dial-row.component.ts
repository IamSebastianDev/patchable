import type { WritableGrain } from '@grainular/grains';
import type { KnobStyle } from '@patchable/spec';
import { PickRow } from './pick-row.component.js';

type DialRowProps = {
  readonly value: WritableGrain<KnobStyle | undefined>;
};

/** The shape of a dial. The empty choice is standard, which a dial is anyway. */
export const DialRow = ({ value }: DialRowProps) =>
  PickRow({
    name: 'style',
    value,
    options: ['', 'skirted', 'pointer', 'cap'],
    empty: 'standard',
  });
