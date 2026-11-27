import { form } from '@grainular/forms';
import { html } from '@grainular/nord';
import { constantSource } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';
import { syncForm } from '../sync-form.js';
import type { NodeFormProps } from './node-form-props.js';
import { nodeParams } from './node-params.js';

export const ConstantSourceForm = (props: NodeFormProps) => {
  const { number, writeNumber } = nodeParams(props);

  const read = () => ({ offset: number('offset') });
  const { controls, set, validate } = form(read());

  const synced = syncForm({
    editor: props.editor,
    read: () => (props.current() ? read() : undefined),
    controls,
    set,
    validate,
    write: { offset: writeNumber('offset') },
  });

  return html`
    <div class="grid gap-2" ${synced}>
      ${NumberRow({
        name: 'offset',
        control: controls.offset,
        placeholder: constantSource.inputs.offset.default,
      })}
    </div>
  `;
};
