import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { socketTypes } from '@patchable/spec';
import { ColorRow } from '../rows/color-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/** Which socket it is, and how far it is turned. Its size is the real one. */
export const SocketForm = ({ model, control }: ControlFormProps<'socket'>) => {
  const { type, turn, color } = control;

  return html`
    ${PickRow({ name: 'type', value: type, options: socketTypes })}
    ${NumberRow({ name: 'turn', value: turn, placeholder: 0 })}
    <div hidden="${derived(type, (chosen) => chosen !== 'rca')}">
      ${ColorRow({
        value: color,
        unset: { title: 'black', fill: 'bg-knob', of: model.color },
      })}
    </div>
  `;
};
