import { html } from '@grainular/nord';
import { controlSizes } from '../../layout/control-sizes.js';
import { LightRow } from '../rows/light-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

export const DisplayForm = ({
  model,
  control: { size, height, color },
}: ControlFormProps<'display'>) => html`
  ${NumberRow({ name: 'size', value: size, placeholder: controlSizes.display })}
  ${NumberRow({ name: 'height', value: height, placeholder: controlSizes.displayHeight })}
  ${LightRow({ value: color, of: model.color })}
`;
