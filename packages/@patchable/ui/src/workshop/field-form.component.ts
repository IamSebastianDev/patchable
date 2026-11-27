import { form } from '@grainular/forms';
import { derived, type Grain } from '@grainular/grains';
import { createDirective, html } from '@grainular/nord';
import type { Editor, Field } from '@patchable/editor';
import { Row } from './row.component.js';
import { satisfiesRule } from './satisfies-rule.js';

type FieldFormProps = {
  readonly editor: Editor;
  /** The fields as they are now, or nothing once their subject is gone. */
  readonly current: () => readonly Field[] | undefined;
  readonly changes: Grain;
};

/** What the form holds: the text of every field, by name. */
const modelOf = (fields: readonly Field[]) =>
  Object.fromEntries(fields.map(({ name, value }) => [name, value]));

/**
 * One form for one subject, whose set of fields does not change. The module and
 * the form are kept equal: changes to the module are set on the form, and what
 * is typed is written to the module once it passes its rules.
 */
export const FieldForm = ({ editor, current, changes }: FieldFormProps) => {
  const initial = current() ?? [];
  const find = (name: string) => current()?.find((field) => field.name === name);

  const { controls, set, validate } = form<Record<string, string>>(modelOf(initial), (schema) =>
    initial.forEach(({ name }) =>
      find(name)?.rules?.forEach(({ message, passes }, index) =>
        // Looked up again when run, since rules depend on the module of the day.
        satisfiesRule(schema[name]!, {
          message,
          passes: (text) => find(name)?.rules?.[index]?.passes(text) ?? passes(text),
        }),
      ),
    ),
  );

  // Form to module. Each control is watched by itself: while the whole form is
  // being set, its other fields are still out of date. These end with the form.
  initial.forEach(({ name }) =>
    controls[name]!.value.subscribe((text) => {
      const field = find(name);
      if (!field || text === field.value) return;

      // `validate` shows what is wrong, even before the field has been left.
      validate();
      if (field.rules?.every(({ passes }) => passes(text)) ?? true) {
        editor.writeField({ field, text });
      }
    }),
  );

  // Module to form. The editor outlives the form, so this has to be ended.
  const following = createDirective(() =>
    editor.draft.spec.subscribe(() => {
      const fields = current();
      if (fields) set(modelOf(fields));
    }),
  );

  const options = (name: string) => () => find(name)?.options;

  return html`
    <div class="grid gap-2" ${following}>
      ${initial.map(({ name }) =>
        Row({
          name,
          control: controls[name]!,
          options: options(name)() && derived(changes, () => [...(options(name)() ?? [])]),
        }),
      )}
    </div>
  `;
};
