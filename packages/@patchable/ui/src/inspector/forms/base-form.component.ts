import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { NumberRow } from '../rows/number-row.component.js';
import { TextRow } from '../rows/text-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/**
 * What every control has: a name, a label and a place on the panel. An empty
 * place shows where the layout puts it.
 */
export const BaseForm = ({ layout, control }: ControlFormProps) => {
  const at = layout.controlAt(control);

  return html`
    ${TextRow({ name: 'id', value: control.id })}
    ${
      control.kind === 'decal' || control.kind === 'image'
        ? ''
        : TextRow({ name: 'label', value: control.label })
    }
    ${NumberRow({ name: 'x', value: control.x, placeholder: derived(at, ({ x }) => String(x)) })}
    ${NumberRow({ name: 'y', value: control.y, placeholder: derived(at, ({ y }) => String(y)) })}
  `;
};
