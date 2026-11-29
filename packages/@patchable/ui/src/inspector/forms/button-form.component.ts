import { CapRow } from '../rows/cap-row.component.js';
import { LightRow } from '../rows/light-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { html } from '@grainular/nord';
import { PickRow } from '../rows/pick-row.component.js';
import { TextRow } from '../rows/text-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/** The empty choice is momentary, which a button is anyway. */
export const ButtonForm = ({
  model,
  control: { mode, shape, size, color, cap, lamp },
}: ControlFormProps<'button'>) => html`
  ${PickRow({ name: 'mode', value: mode, options: ['', 'toggle'], empty: 'momentary' })}
  ${PickRow({ name: 'shape', value: shape, options: ['', 'square'], empty: 'round' })}
  ${NumberRow({ name: 'size', value: size, placeholder: 32 })}
  ${LightRow({ value: color, of: model.color })} ${CapRow({ value: cap, of: model.color })}
  ${TextRow({ name: 'lamp', value: lamp })}
`;
