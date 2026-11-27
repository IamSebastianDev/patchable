import { html } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import { biquadFilter } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';

export const BiquadFilterForm = ({ params }: NodeModel) => html`
  ${PickRow({
    name: 'type',
    value: params['type']!,
    options: ['', ...biquadFilter.inputs.type.options],
    empty: 'default',
  })}
  ${NumberRow({
    name: 'frequency',
    value: params['frequency']!,
    placeholder: biquadFilter.inputs.frequency.default,
  })}
  ${NumberRow({
    name: 'detune',
    value: params['detune']!,
    placeholder: biquadFilter.inputs.detune.default,
  })}
  ${NumberRow({
    name: 'Q',
    value: params['Q']!,
    placeholder: biquadFilter.inputs.Q.default,
  })}
  ${NumberRow({
    name: 'gain',
    value: params['gain']!,
    placeholder: biquadFilter.inputs.gain.default,
  })}
`;
