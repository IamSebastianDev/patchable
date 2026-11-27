import { html } from '@grainular/nord';
import { IMAGE_SIZE } from '../../decal/image-size.js';
import { NumberRow } from '../rows/number-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

export const ImageForm = ({ control: { size, turn } }: ControlFormProps<'image'>) => html`
  ${NumberRow({ name: 'size', value: size, placeholder: IMAGE_SIZE })}
  ${NumberRow({ name: 'turn', value: turn, placeholder: 0 })}
`;
