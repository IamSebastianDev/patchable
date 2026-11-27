import { html } from '@grainular/nord';
import { decalShapes } from '@patchable/spec';
import { DECAL_SIZE } from '../../decal/decal-size.js';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

export const DecalForm = ({ control: { shape, size, turn } }: ControlFormProps<'decal'>) => html`
  ${PickRow({ name: 'shape', value: shape, options: decalShapes })}
  ${NumberRow({ name: 'size', value: size, placeholder: DECAL_SIZE })}
  ${NumberRow({ name: 'turn', value: turn, placeholder: 0 })}
`;
