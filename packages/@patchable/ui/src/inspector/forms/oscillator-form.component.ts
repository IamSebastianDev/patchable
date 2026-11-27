import { html } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import { oscillator } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';

export const OscillatorForm = ({ params }: NodeModel) => html`
  ${PickRow({
    name: 'type',
    value: params['type']!,
    options: ['', ...oscillator.inputs.type.options],
    empty: 'default',
  })}
  ${NumberRow({
    name: 'frequency',
    value: params['frequency']!,
    placeholder: oscillator.inputs.frequency.default,
  })}
  ${NumberRow({
    name: 'detune',
    value: params['detune']!,
    placeholder: oscillator.inputs.detune.default,
  })}
`;
