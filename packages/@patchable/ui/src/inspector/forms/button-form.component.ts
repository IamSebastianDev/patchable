import { html } from '@grainular/nord';
import { PickRow } from '../rows/pick-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/** The empty choice is momentary, which a button is anyway. */
export const ButtonForm = ({ control: { mode, shape } }: ControlFormProps<'button'>) => html`
  ${PickRow({ name: 'mode', value: mode, options: ['', 'toggle'], empty: 'momentary' })}
  ${PickRow({ name: 'shape', value: shape, options: ['', 'square'], empty: 'round' })}
`;
