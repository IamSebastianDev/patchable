import { html } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import { gain } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';

export const GainForm = ({ params }: NodeModel) => html`
  ${NumberRow({
    name: 'gain',
    value: params['gain']!,
    placeholder: gain.inputs.gain.default,
  })}
`;
