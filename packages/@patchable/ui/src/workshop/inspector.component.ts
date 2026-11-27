import { combined, derived, grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import { controlFields, moduleFields, type Editor, type Field } from '@patchable/editor';
import { layoutControls } from '../layout/layout-controls.js';
import { writable } from '../shared/writable.js';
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

  // A refused value leaves the spec as it was, and would stay on screen. Counting
  // the writes makes every one of them show the field's real value again.
  const writes = grain(0);
  const changes = combined([draft.spec, selection, writes]);

  const field = (name: string) => current().find((candidate) => candidate.name === name);

  const row = (name: string) => {
    // A row on its way out may be asked once more, when its field is gone.
    const value = derived(changes, () => field(name)?.value ?? '');

    const write = (text: string) => {
      writeField({ field: field(name)!, text });
      writes.update((count) => count + 1);
    };

    const options = field(name)?.options
      ? derived(changes, () => [...(field(name)?.options ?? [])])
      : undefined;

    return Row({ name, value: writable(value, write), options });
  };

  const names = derived(changes, () => current().map(({ name }) => name));

  return html`<section class="grid gap-2">${$each(names).$as(row)}</section>`;
};
