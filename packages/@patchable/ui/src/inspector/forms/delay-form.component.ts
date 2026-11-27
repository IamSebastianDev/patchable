import { html } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import { delay } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';

export const DelayForm = ({ params }: NodeModel) => html`
  ${NumberRow({
    name: 'delayTime',
    value: params['delayTime']!,
    placeholder: delay.inputs.delayTime.default,
  })}
`;
