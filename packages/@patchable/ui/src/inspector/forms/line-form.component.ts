import { html } from '@grainular/nord';
import { CheckRow } from '../rows/check-row.component.js';
import { ColorRow } from '../rows/color-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { TextRow } from '../rows/text-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/** A line is its path, written as SVG writes one, from where the line stands. */
export const LineForm = ({ model, control }: ControlFormProps<'line'>) => {
  const { d, width, dashed, dotted, filled, color } = control;

  return html`
    ${TextRow({ name: 'd', value: d })}
    ${NumberRow({ name: 'width', value: width, placeholder: 1 })}
    ${CheckRow({ name: 'dashed', value: dashed })} ${CheckRow({ name: 'dotted', value: dotted })}
    ${CheckRow({ name: 'filled', value: filled })}
    ${ColorRow({
      value: color,
      unset: { title: "the module's ink", fill: 'bg-art', of: model.color },
    })}
  `;
};
