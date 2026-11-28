import type { WritableGrain } from '@grainular/grains';
import type { JackStyle } from '@patchable/spec';
import { PickRow } from './pick-row.component.js';

type NutRowProps = {
  readonly value: WritableGrain<JackStyle | undefined>;
};

/** The nut of a jack. The empty choice is hex, which a jack has anyway. */
export const NutRow = ({ value }: NutRowProps) =>
  PickRow({ name: 'style', value, options: ['', 'knurled', 'black'], empty: 'hex' });
