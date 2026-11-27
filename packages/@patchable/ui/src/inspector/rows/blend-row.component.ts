import type { WritableGrain } from '@grainular/grains';
import { blends, type Blend } from '@patchable/spec';
import { PickRow } from './pick-row.component.js';

/** The empty choice is no blending at all. */
export const BlendRow = ({ value }: { readonly value: WritableGrain<Blend | undefined> }) =>
  PickRow({ name: 'blend', value, options: ['', ...blends], empty: 'normal' });
