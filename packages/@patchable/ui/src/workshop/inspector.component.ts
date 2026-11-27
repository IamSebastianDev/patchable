import { combined, derived } from '@grainular/grains';
import { $each, createDirective, html } from '@grainular/nord';
import { controlFields, moduleFields, type Editor, type Field } from '@patchable/editor';
import { layoutControls } from '../layout/layout-controls.js';
import { createFieldGrains } from './create-field-grains.js';
import { Row } from './row.component.js';

type InspectorProps = {
  readonly editor: Editor;
};

/**
 * The fields of the selected control, or of the module when nothing is selected.
 *
 * Rows are keyed by field name, so a row that stays keeps its input, and its
 * focus, while only what it shows changes.
 */
export const Inspector = ({ editor: { draft, selection, writeField } }: InspectorProps) => {
  const current = (): readonly Field[] => {
    const spec = draft.spec();
    const control = spec.controls.find(({ id }) => id === selection());
    if (!control) return moduleFields(spec);

    return controlFields({ control, spec, at: layoutControls(spec).get(control.id)! });
  };

  const changes = combined([draft.spec, selection]);
  const values = createFieldGrains({
    sources: [draft.spec, selection],
    current,
    write: writeField,
  });
  // The fields follow the editor for as long as the inspector is on screen.
  const following = createDirective(() => values.stop);

  const options = (name: string) => () => current().find((field) => field.name === name)?.options;

  const row = (name: string) =>
    Row({
      name,
      value: values.grainFor(name),
      // A row on its way out may be asked once more, when its field is gone.
      options: options(name)() && derived(changes, () => [...(options(name)() ?? [])]),
    });

  const names = derived(changes, () => current().map(({ name }) => name));

  return html`<section class="grid gap-2" ${following}>${$each(names).$as(row)}</section>`;
};
