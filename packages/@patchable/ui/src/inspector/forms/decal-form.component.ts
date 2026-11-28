import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { decalShapes } from '@patchable/spec';
import { CheckRow } from '../rows/check-row.component.js';
import { ColorRow } from '../rows/color-row.component.js';
import { BlendRow } from '../rows/blend-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import { RangeRow } from '../rows/range-row.component.js';
import type { ControlFormProps } from './control-form-props.js';
import { controlSizes } from '../../layout/control-sizes.js';
import { decalRectangles } from '../../decal/decal-rectangles.js';

export const DecalForm = ({ model, control, quietly }: ControlFormProps<'decal'>) => {
  const { shape, size, height, rounding, turn, color, blend, sticker } = control;

  return html`
    ${PickRow({ name: 'shape', value: shape, options: decalShapes })}
    ${NumberRow({ name: 'size', value: size, placeholder: controlSizes.decal })}
    ${NumberRow({
      name: 'height',
      value: height,
      placeholder: derived(size, (side) => String(side || controlSizes.decal)),
    })}
    <div hidden="${derived(shape, (name) => !decalRectangles[name])}">
      ${RangeRow({ name: 'rounding', value: rounding, min: 0, max: 100, quietly })}
    </div>
    ${NumberRow({ name: 'turn', value: turn, placeholder: 0 })}
    ${ColorRow({
      value: color,
      unset: { title: "the module's ink", fill: 'bg-art', of: model.color },
    })}
    ${BlendRow({ value: blend })} ${CheckRow({ name: 'sticker', value: sticker })}
  `;
};
