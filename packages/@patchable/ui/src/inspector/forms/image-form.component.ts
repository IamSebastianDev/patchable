import { html } from '@grainular/nord';
import { BlendRow } from '../rows/blend-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import type { ControlFormProps } from './control-form-props.js';
import { controlSizes } from '../../layout/control-sizes.js';

export const ImageForm = ({ control: { size, turn, blend } }: ControlFormProps<'image'>) => html`
  ${NumberRow({ name: 'size', value: size, placeholder: controlSizes.image })}
  ${NumberRow({ name: 'turn', value: turn, placeholder: 0 })} ${BlendRow({ value: blend })}
`;
