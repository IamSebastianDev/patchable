import { html } from '@grainular/nord';
import { controlSizes } from '../../layout/control-sizes.js';
import { CheckRow } from '../rows/check-row.component.js';
import { ColorRow } from '../rows/color-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { TextRow } from '../rows/text-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

export const LabelForm = ({ model, control }: ControlFormProps<'label'>) => {
  const { text, size, turn, plate, color } = control;

  return html`
    ${TextRow({ name: 'text', value: text })}
    ${NumberRow({ name: 'size', value: size, placeholder: controlSizes.label })}
    ${NumberRow({ name: 'turn', value: turn, placeholder: 0 })}
    ${CheckRow({ name: 'plate', value: plate })}
    ${ColorRow({
      value: color,
      unset: { title: 'the lettering', fill: 'bg-panel-ink', of: model.color },
    })}
  `;
};
