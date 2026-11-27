import { html } from '@grainular/nord';
import { KNOB_SIZE } from '../../knob/knob-size.js';
import { SLIDER_SIZE } from '../../slider/slider-size.js';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/** What knobs and sliders have besides: the range of values they cover. */
export const RangeForm = ({ control }: ControlFormProps<'knob' | 'slider'>) => html`
  ${NumberRow({ name: 'min', value: control.min })}
  ${NumberRow({ name: 'max', value: control.max })}
  ${NumberRow({ name: 'default', value: control.default })}
  ${NumberRow({ name: 'size', value: control.size, placeholder: control.kind === 'slider' ? SLIDER_SIZE : KNOB_SIZE })}
  ${PickRow({
    name: 'curve',
    value: control.curve,
    options: ['', 'exp', 'square'],
    empty: 'linear',
  })}
`;
