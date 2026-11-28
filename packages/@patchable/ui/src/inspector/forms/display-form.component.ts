import { html } from '@grainular/nord';
import { displayStyles } from '@patchable/spec';
import { controlSizes } from '../../layout/control-sizes.js';
import { LightRow } from '../rows/light-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/** The empty choice stands for the first style, which a display has anyway. */
const [usual, ...others] = displayStyles;

export const DisplayForm = ({
  model,
  control: { size, height, style, color },
}: ControlFormProps<'display'>) => html`
  ${NumberRow({ name: 'size', value: size, placeholder: controlSizes.display })}
  ${NumberRow({ name: 'height', value: height, placeholder: controlSizes.displayHeight })}
  ${PickRow({ name: 'style', value: style, options: ['', ...others], empty: usual })}
  ${LightRow({ value: color, of: model.color })}
`;
