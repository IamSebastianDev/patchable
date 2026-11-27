import { html } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import { supply } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';

export const SupplyForm = ({ params }: NodeModel) => html`
  ${NumberRow({
    name: 'capacity',
    value: params['capacity']!,
    placeholder: supply.inputs.capacity.default,
  })}
  ${NumberRow({
    name: 'headers',
    value: params['headers']!,
    placeholder: supply.inputs.headers.default,
  })}
`;
