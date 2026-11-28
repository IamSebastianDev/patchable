import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { decalShapes } from '@patchable/spec';
import { ColorRow } from '../rows/color-row.component.js';
import { BlendRow } from '../rows/blend-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import type { ControlFormProps } from './control-form-props.js';
import { controlSizes } from '../../layout/control-sizes.js';

export const DecalForm = ({ model, control }: ControlFormProps<'decal'>) => {
  const { shape, size, height, turn, color, blend } = control;

  return html`
    ${PickRow({ name: 'shape', value: shape, options: decalShapes })}
    ${NumberRow({ name: 'size', value: size, placeholder: controlSizes.decal })}
    ${NumberRow({
      name: 'height',
      value: height,
      placeholder: derived(size, (side) => String(side || controlSizes.decal)),
    })}
    ${NumberRow({ name: 'turn', value: turn, placeholder: 0 })}
    ${ColorRow({
      value: color,
      unset: { title: "the module's ink", fill: 'bg-art', of: model.color },
    })}
    ${BlendRow({ value: blend })}
  `;
};
