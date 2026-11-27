import { combined, derived } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import { controlFields, moduleFields, type Editor } from '@patchable/editor';
import { layoutControls } from '../layout/layout-controls.js';
import { FieldForm } from './field-form.component.js';

type InspectorProps = {
  readonly editor: Editor;
};

/** The fields of the selected control, or of the module when nothing is selected. */
export const Inspector = ({ editor }: InspectorProps) => {
  const { draft, selection } = editor;

  const fieldsOf = (id: string | undefined) => {
    const spec = draft.spec();
    if (id === undefined) return moduleFields(spec);

    const control = spec.controls.find((candidate) => candidate.id === id);
    return control && controlFields({ control, spec, at: layoutControls(spec).get(id)! });
  };

  const changes = combined([draft.spec, selection]);

  // What is inspected, and which fields that takes, as one comparable value. A
  // one item list keyed by it gives each subject a fresh form, and keeps the
  // form for as long as only values change.
  const subject = derived(changes, () => {
    const id = selection();
    const names = (fieldsOf(id) ?? moduleFields(draft.spec())).map(({ name }) => name);

    return [JSON.stringify([id ?? null, names])];
  });

  const inspect = () => {
    const id = selection();
    return FieldForm({ editor, current: () => fieldsOf(id), changes });
  };

  return html`<section class="grid gap-2">${$each(subject).$as(inspect)}</section>`;
};
