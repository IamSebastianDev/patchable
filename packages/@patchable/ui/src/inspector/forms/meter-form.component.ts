import { html } from '@grainular/nord';
import { meterStyles } from '@patchable/spec';
import { ColorRow } from '../rows/color-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/** The empty choice stands for the first style, which a meter has anyway. */
const [usual, ...others] = meterStyles;

export const MeterForm = ({ model, control: { style, color } }: ControlFormProps<'meter'>) => html`
  ${PickRow({ name: 'style', value: style, options: ['', ...others], empty: usual })}
  ${ColorRow({
    value: color,
    tone: 'bg-glow',
    unset: { title: 'Lamp colour of the module', fill: 'bg-glow', of: model.color },
  })}
`;
