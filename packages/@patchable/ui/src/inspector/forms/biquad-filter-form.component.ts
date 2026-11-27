import { form } from '@grainular/forms';
import { grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { biquadFilter } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import { syncForm } from '../sync-form.js';
import type { NodeFormProps } from './node-form-props.js';
import { nodeParams } from './node-params.js';

const { frequency, detune, Q, gain, type } = biquadFilter.inputs;

export const BiquadFilterForm = (props: NodeFormProps) => {
  const { number, option, writeNumber, writeOption } = nodeParams(props);

  const read = () => ({
    type: option('type'),
    frequency: number('frequency'),
    detune: number('detune'),
    Q: number('Q'),
    gain: number('gain'),
  });
  const { controls, set, validate } = form(read());

  const synced = syncForm({
    editor: props.editor,
    read: () => (props.current() ? read() : undefined),
    controls,
    set,
    validate,
    write: {
      type: writeOption('type'),
      frequency: writeNumber('frequency'),
      detune: writeNumber('detune'),
      Q: writeNumber('Q'),
      gain: writeNumber('gain'),
    },
  });

  return html`
    <div class="grid gap-2" ${synced}>
      ${PickRow({ name: 'type', control: controls.type, options: grain(['', ...type.options]), empty: 'default' })}
      ${NumberRow({ name: 'frequency', control: controls.frequency, placeholder: frequency.default })}
      ${NumberRow({ name: 'detune', control: controls.detune, placeholder: detune.default })}
      ${NumberRow({ name: 'Q', control: controls.Q, placeholder: Q.default })}
      ${NumberRow({ name: 'gain', control: controls.gain, placeholder: gain.default })}
    </div>
  `;
};
