import { form } from '@grainular/forms';
import { html } from '@grainular/nord';
import { gain } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';
import { syncForm } from '../sync-form.js';
import type { NodeFormProps } from './node-form-props.js';
import { nodeParams } from './node-params.js';

export const GainForm = (props: NodeFormProps) => {
  const { number, writeNumber } = nodeParams(props);

  const read = () => ({ gain: number('gain') });
  const { controls, set, validate } = form(read());

  const synced = syncForm({
    editor: props.editor,
    read: () => (props.current() ? read() : undefined),
    controls,
    set,
    validate,
    write: { gain: writeNumber('gain') },
  });

  return html`
    <div class="grid gap-2" ${synced}>
      ${NumberRow({
        name: 'gain',
        control: controls.gain,
        placeholder: gain.inputs.gain.default,
      })}
    </div>
  `;
};
