import { html } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import { constantSource } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';

export const ConstantSourceForm = ({ params }: NodeModel) => html`
  ${NumberRow({
    name: 'offset',
    value: params['offset']!,
    placeholder: constantSource.inputs.offset.default,
  })}
`;
