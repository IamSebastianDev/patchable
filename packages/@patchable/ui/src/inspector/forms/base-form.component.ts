import { form, pattern } from '@grainular/forms';
import { html } from '@grainular/nord';
import { updateControl } from '@patchable/editor';
import { ID_PATTERN } from '@patchable/spec';
import { layoutControls } from '../../layout/layout-controls.js';
import { NumberRow } from '../rows/number-row.component.js';
import { TextRow } from '../rows/text-row.component.js';
import { syncForm } from '../sync-form.js';
import { isNumber } from '../validators/is-number.js';
import { unusedId } from '../validators/unused-id.js';
import type { ControlFormProps } from './control-form-props.js';

/** What every control has: a name, a label and a place on the panel. */
export const BaseForm = ({ editor, id, current }: ControlFormProps) => {
  const { draft, rename } = editor;

  const read = () => {
    const control = current();
    if (!control) return undefined;

    // A control the spec has not placed is shown where the layout put it.
    const at = layoutControls(draft.spec()).get(id)!;
    const { label = '', x = at.x, y = at.y } = control;

    return { id: control.id, label, x: x as number | null, y: y as number | null };
  };

  const others = () => draft.spec().controls.flatMap((c) => (c.id === id ? [] : [c.id]));

  const { controls, set, validate } = form(read()!, (schema) => {
    pattern(schema.id, {
      regex: ID_PATTERN,
      message: 'Lowercase letters, digits and _, starting with a letter.',
    });
    unusedId(schema.id, { taken: others, message: 'Another control has this id.' });
    isNumber(schema.x, { message: 'Enter a number.' });
    isNumber(schema.y, { message: 'Enter a number.' });
  });

  const change = (patch: { readonly label?: string; readonly x?: number; readonly y?: number }) =>
    draft.edit(updateControl({ id, change: (control) => ({ ...control, ...patch }) }));

  const synced = syncForm({
    editor,
    read,
    controls,
    set,
    validate,
    write: {
      id: (to) => rename({ part: 'control', from: id, to }),
      label: (label) => change({ label }),
      x: (x) => change({ x: x! }),
      y: (y) => change({ y: y! }),
    },
  });

  return html`
    <div class="grid gap-2" ${synced}>
      ${TextRow({ name: 'id', control: controls.id })}
      ${TextRow({ name: 'label', control: controls.label })}
      ${NumberRow({ name: 'x', control: controls.x })}
      ${NumberRow({ name: 'y', control: controls.y })}
    </div>
  `;
};
