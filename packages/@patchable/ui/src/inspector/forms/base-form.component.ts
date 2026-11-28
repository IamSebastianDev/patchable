import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { NumberRow } from '../rows/number-row.component.js';
import { TextRow } from '../rows/text-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/**
 * What every control has: an id and a place on the panel. An empty place shows
 * where the layout puts it. What is worked or patched can be named and described.
 */
export const BaseForm = ({ layout, control }: ControlFormProps) => {
  const at = layout.controlAt(control);

  return html`
    ${TextRow({ name: 'id', value: control.id })}
    ${NumberRow({ name: 'x', value: control.x, placeholder: derived(at, ({ x }) => String(x)) })}
    ${NumberRow({ name: 'y', value: control.y, placeholder: derived(at, ({ y }) => String(y)) })}
    ${'description' in control ? TextRow({ name: 'name', value: control.name }) : ''}
    ${'description' in control ? TextRow({ name: 'description', value: control.description }) : ''}
  `;
};
