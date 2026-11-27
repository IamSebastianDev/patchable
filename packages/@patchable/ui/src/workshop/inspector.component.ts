import { combined, derived, type Grain } from '@grainular/grains';
import { $render, html, on } from '@grainular/nord';
import { controlFields, moduleFields, type Editor, type Field } from '@patchable/editor';
import { layoutControls } from '../layout/layout-controls.js';
import { boundValue } from '../shared/bound-value.directive.js';
import { distinct } from '../shared/distinct.js';
import { isFormControl } from '../shared/is-form-control.js';

type FieldProps = {
  readonly name: string;
  readonly options: readonly string[] | undefined;
  readonly value: Grain<string>;
  readonly onWrite: (event: Event) => void;
};

const picked = ({ name, options = [], value, onWrite }: FieldProps) => html`
  <select class="input" data-field="${name}" ${boundValue(value)} ${on('change', onWrite)}>
    ${options.map((option) => html`<option value="${option}">${option || 'none'}</option>`)}
  </select>
`;

const typed = ({ name, value, onWrite }: FieldProps) => html`
  <input
    class="input"
    data-field="${name}"
    spellcheck="false"
    ${boundValue(value)}
    ${on('change', onWrite)}
  />
`;

/** The fields of the selected control, or of the module when nothing is selected. */
export const Inspector = ({ editor }: { readonly editor: Editor }) => {
  const { draft, selection, writeField } = editor;

  const current = (): readonly Field[] => {
    const spec = draft.spec();
    const control = spec.controls.find(({ id }) => id === selection());
    if (!control) return moduleFields(spec);

    return controlFields({ control, spec, at: layoutControls(spec).get(control.id)! });
  };

  const changes = combined([draft.spec, selection]);
  const field = (name: string) => current().find((candidate) => candidate.name === name);

  // The form is only rebuilt when it would look different: another selection, or
  // other fields. Typing a value must not take the focus away.
  const form = distinct(
    derived(changes, () =>
      JSON.stringify([selection(), current().map(({ name, options }) => [name, options])]),
    ),
  );

  const line = ({ name, options }: Field) => {
    const value = derived(changes, () => field(name)?.value ?? '');

    const onWrite = ({ target }: Event) => {
      if (!isFormControl(target)) return;

      writeField({ field: field(name)!, text: target.value });
      // A value that was refused must not stay on screen.
      if (target.isConnected) target.value = value();
    };

    const component = options ? picked : typed;

    return html`
      <label class="grid grid-cols-[5rem_1fr] items-center gap-2">
        <span class="text-muted text-xs">${name}</span>
        ${component({ name, options, value, onWrite })}
      </label>
    `;
  };

  return html`
    <section class="grid gap-2">
      ${$render(derived(form, () => html`<div class="grid gap-2">${current().map(line)}</div>`))}
    </section>
  `;
};
