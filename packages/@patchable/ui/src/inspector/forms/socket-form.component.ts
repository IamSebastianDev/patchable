import { html } from '@grainular/nord';
import { socketTypes } from '@patchable/spec';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/** Which socket it is, and how far it is turned. Its size is the real one. */
export const SocketForm = ({ control: { type, turn } }: ControlFormProps<'socket'>) => html`
  ${PickRow({ name: 'type', value: type, options: socketTypes })}
  ${NumberRow({ name: 'turn', value: turn, placeholder: 0 })}
`;
