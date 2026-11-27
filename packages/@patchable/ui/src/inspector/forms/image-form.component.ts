import { html } from '@grainular/nord';
import { IMAGE_SIZE } from '../../decal/image-size.js';
import { BlendRow } from '../rows/blend-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

export const ImageForm = ({ control: { size, turn, blend } }: ControlFormProps<'image'>) => html`
  ${NumberRow({ name: 'size', value: size, placeholder: IMAGE_SIZE })}
  ${NumberRow({ name: 'turn', value: turn, placeholder: 0 })} ${BlendRow({ value: blend })}
`;
