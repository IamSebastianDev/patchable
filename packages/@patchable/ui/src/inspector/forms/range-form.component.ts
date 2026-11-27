import { html } from '@grainular/nord';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/** What knobs and sliders have besides: the range of values they cover. */
export const RangeForm = ({ control }: ControlFormProps<'knob' | 'slider'>) => html`
  ${NumberRow({ name: 'min', value: control.min })}
  ${NumberRow({ name: 'max', value: control.max })}
  ${NumberRow({ name: 'default', value: control.default })}
  ${PickRow({
    name: 'curve',
    value: control.curve,
    options: ['', 'exp', 'square'],
    empty: 'linear',
  })}
`;
