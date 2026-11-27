import { html } from '@grainular/nord';
import { meterStyles } from '@patchable/spec';
import { PickRow } from '../rows/pick-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/** The empty choice stands for the first style, which a meter has anyway. */
const [usual, ...others] = meterStyles;

export const MeterForm = ({ control: { style } }: ControlFormProps<'meter'>) => html`
  ${PickRow({ name: 'style', value: style, options: ['', ...others], empty: usual })}
`;
