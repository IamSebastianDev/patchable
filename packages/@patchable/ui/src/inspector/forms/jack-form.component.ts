import { form } from '@grainular/forms';
import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { updateControl } from '@patchable/editor';
import type { Control } from '@patchable/spec';
import { PickRow } from '../rows/pick-row.component.js';
import { syncForm } from '../sync-form.js';
import type { ControlFormProps } from './control-form-props.js';

/** Sets or clears a normal: an absent one is not the same as an empty one. */
const normalled = (source: string) => (control: Control) => {
  if (control.kind !== 'jack') return control;

  const { normal: _, ...rest } = control;
  return source ? { ...rest, normal: source } : rest;
};

/** What input jacks have besides: where they listen while nothing is patched. */
export const JackForm = ({ editor, id, current }: ControlFormProps) => {
  const jack = current();
  // Only an input can be normalled.
  if (jack?.kind !== 'jack' || jack.dir !== 'in') return html``;

  const read = () => {
    const control = current();
    return control?.kind === 'jack' ? { normal: control.normal ?? '' } : undefined;
  };

  const { controls, set, validate } = form(read()!);

  const sources = derived(editor.draft.spec, ({ controls: all }) => [
    '',
    ...all.flatMap((other) =>
      other.kind === 'jack' && other.dir === 'in' && other.id !== id ? [other.id] : [],
    ),
  ]);

  const synced = syncForm({
    editor,
    read,
    controls,
    set,
    validate,
    write: {
      normal: (source) => editor.draft.edit(updateControl({ id, change: normalled(source) })),
    },
  });

  return html`
    <div class="grid gap-2" ${synced}>
      ${PickRow({ name: 'normal', control: controls.normal, options: sources })}
    </div>
  `;
};
