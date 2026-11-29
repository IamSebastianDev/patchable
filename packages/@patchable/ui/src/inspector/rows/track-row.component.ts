import type { WritableGrain } from '@grainular/grains';
import type { SliderStyle } from '@patchable/spec';
import { PickRow } from './pick-row.component.js';

type TrackRowProps = {
  readonly value: WritableGrain<SliderStyle | undefined>;
};

/** The shape of a slider. The empty choice is standard, which one is anyway. */
export const TrackRow = ({ value }: TrackRowProps) =>
  PickRow({ name: 'style', value, options: ['', 'upright'], empty: 'standard' });
