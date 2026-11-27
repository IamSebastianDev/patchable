import { form } from '@grainular/forms';
import { html } from '@grainular/nord';
import { delay } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';
import { syncForm } from '../sync-form.js';
import type { NodeFormProps } from './node-form-props.js';
import { nodeParams } from './node-params.js';

export const DelayForm = (props: NodeFormProps) => {
  const { number, writeNumber } = nodeParams(props);

  const read = () => ({ delayTime: number('delayTime') });
  const { controls, set, validate } = form(read());

  const synced = syncForm({
    editor: props.editor,
    read: () => (props.current() ? read() : undefined),
    controls,
    set,
    validate,
    write: { delayTime: writeNumber('delayTime') },
  });

  return html`
    <div class="grid gap-2" ${synced}>
      ${NumberRow({
        name: 'delayTime',
        control: controls.delayTime,
        placeholder: delay.inputs.delayTime.default,
      })}
    </div>
  `;
};
