import { form, min, required } from '@grainular/forms';
import { html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { NumberRow } from '../rows/number-row.component.js';
import { TextRow } from '../rows/text-row.component.js';
import { syncForm } from '../sync-form.js';

export const ModuleForm = ({ editor }: { readonly editor: Editor }) => {
  const read = () => {
    const { name, title = '', hp = null } = editor.draft.spec();
    return { name, title, hp };
  };

  const { controls, set, validate } = form(read(), (schema) => {
    required(schema.name, { message: 'A module needs a name.' });
    min(schema.hp, { min: 1, message: 'A width of 1 or more.' });
  });

  const synced = syncForm({
    editor,
    read,
    controls,
    set,
    validate,
    write: {
      name: (name) => editor.draft.edit((spec) => ({ ...spec, name })),
      title: (title) => editor.draft.edit((spec) => ({ ...spec, title })),
      // Emptied is left as it was: a width is a whole number or not there at all.
      hp: (hp) => {
        if (hp !== null) editor.draft.edit((spec) => ({ ...spec, hp: Math.round(hp) }));
      },
    },
  });

  return html`
    <div class="grid gap-2" ${synced}>
      ${TextRow({ name: 'name', control: controls.name })}
      ${TextRow({ name: 'title', control: controls.title })}
      ${NumberRow({ name: 'hp', control: controls.hp })}
    </div>
  `;
};
