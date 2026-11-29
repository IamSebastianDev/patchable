import { DialRow } from '../rows/dial-row.component.js';
import { TrackRow } from '../rows/track-row.component.js';
import { CapRow } from '../rows/cap-row.component.js';
import { LightRow } from '../rows/light-row.component.js';
import { html } from '@grainular/nord';
import { valueFormats } from '@patchable/spec';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import { TextRow } from '../rows/text-row.component.js';
import type { ControlFormProps } from './control-form-props.js';
import { controlSizes } from '../../layout/control-sizes.js';

/** What knobs and sliders have besides: the range of values they cover. */
export const RangeForm = ({ model, control }: ControlFormProps<'knob' | 'slider'>) => html`
  ${NumberRow({ name: 'min', value: control.min })}
  ${NumberRow({ name: 'max', value: control.max })}
  ${NumberRow({ name: 'default', value: control.default })}
  ${NumberRow({ name: 'size', value: control.size, placeholder: control.kind === 'slider' ? controlSizes.slider : controlSizes.knob })}
  ${control.kind === 'knob' ? DialRow({ value: control.style }) : TrackRow({ value: control.style })}
  ${PickRow({ name: 'format', value: control.format, options: ['', ...valueFormats], empty: 'number' })}
  ${PickRow({
    name: 'curve',
    value: control.curve,
    options: ['', 'exp', 'square'],
    empty: 'linear',
  })}
  ${LightRow({ value: control.color, of: model.color })}
  ${CapRow({ value: control.cap, of: model.color })}
  ${control.kind === 'slider' ? TextRow({ name: 'lamp', value: control.lamp }) : ''}
`;
