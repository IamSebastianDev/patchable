import type { Grain, WritableGrain } from '@grainular/grains';
import type { Color } from '@patchable/spec';
import { ColorRow } from './color-row.component.js';

type LightRowProps = {
  readonly value: WritableGrain<Color | undefined>;
  /** The colour of the module, whose light applies while none is picked. */
  readonly of: Grain<Color | undefined>;
};

/** What a part that lights shines in. */
export const LightRow = ({ value, of }: LightRowProps) =>
  ColorRow({
    name: 'light',
    value,
    tone: 'bg-glow',
    unset: { title: 'The light of the module', fill: 'bg-glow', of },
  });
