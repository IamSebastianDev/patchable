import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { controlSizes } from '../../layout/control-sizes.js';
import { LightRow } from '../rows/light-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

export const ScreenForm = ({
  model,
  control: { size, height, color },
}: ControlFormProps<'screen'>) => html`
  ${NumberRow({ name: 'size', value: size, placeholder: controlSizes.screen })}
  ${NumberRow({
    name: 'height',
    value: height,
    placeholder: derived(size, (side) => String(side || controlSizes.screen)),
  })}
  ${LightRow({ value: color, of: model.color })}
`;
