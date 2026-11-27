import { html } from '@grainular/nord';
import { decalShapes } from '@patchable/spec';
import { DECAL_SIZE } from '../../decal/decal-size.js';
import { ColorRow } from '../rows/color-row.component.js';
import { BlendRow } from '../rows/blend-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

export const DecalForm = ({ model, control }: ControlFormProps<'decal'>) => {
  const { shape, size, turn, color, blend } = control;

  return html`
    ${PickRow({ name: 'shape', value: shape, options: decalShapes })}
    ${NumberRow({ name: 'size', value: size, placeholder: DECAL_SIZE })}
    ${NumberRow({ name: 'turn', value: turn, placeholder: 0 })}
    ${ColorRow({
      value: color,
      unset: { title: "the module's ink", fill: 'bg-art', of: model.color },
    })}
    ${BlendRow({ value: blend })}
  `;
};
