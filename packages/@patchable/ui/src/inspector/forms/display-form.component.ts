import { html } from '@grainular/nord';
import { LightRow } from '../rows/light-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

export const DisplayForm = ({
  model,
  control: { size, color },
}: ControlFormProps<'display'>) => html`
  ${NumberRow({ name: 'size', value: size })} ${LightRow({ value: color, of: model.color })}
`;
