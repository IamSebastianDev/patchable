import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { labelStyles } from '@patchable/spec';
import { labelSize } from '../../label/label-size.js';
import { PickRow } from '../rows/pick-row.component.js';
import { CheckRow } from '../rows/check-row.component.js';
import { ColorRow } from '../rows/color-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { TextRow } from '../rows/text-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

export const LabelForm = ({ model, control }: ControlFormProps<'label'>) => {
  const { text, size, turn, plate, color, style } = control;

  return html`
    ${TextRow({ name: 'text', value: text })}
    ${NumberRow({
      name: 'size',
      value: size,
      placeholder: derived(style, (look) => String(labelSize(look))),
    })}
    ${NumberRow({ name: 'turn', value: turn, placeholder: 0 })}
    ${PickRow({ name: 'style', value: style, options: ['', ...labelStyles], empty: 'printed' })}
    <div hidden="${derived(style, Boolean)}">${CheckRow({ name: 'plate', value: plate })}</div>
    ${ColorRow({
      value: color,
      unset: { title: 'the lettering', fill: 'bg-panel-ink', of: model.color },
    })}
  `;
};
