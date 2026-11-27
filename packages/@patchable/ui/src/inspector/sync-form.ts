import type { Control } from '@grainular/forms';
import { createDirective } from '@grainular/nord';
import type { Editor } from '@patchable/editor';

type Options<T> = {
  readonly editor: Editor;
  /** The values as the module has them, or nothing once their subject is gone. */
  readonly read: () => T | undefined;
  /** What to do with each value once it is valid. */
  readonly write: { readonly [K in keyof T]: (value: T[K]) => void };
  readonly controls: { readonly [K in keyof T]: Control<T[K]> };
  readonly set: (model: T) => void;
  readonly validate: () => boolean;
};

/**
 * Keeps a form and the module equal, for every form in one place. Returns the
 * directive to put on the form's element.
 */
export const syncForm = <T extends Record<string, unknown>>(options: Options<T>) => {
  const { editor, read, write, controls, set, validate } = options;

  /*
   * Form to module. Each control is watched by itself: while the whole form is
   * being set, its other controls are still out of date, and a listener on the
   * form's value would write those back. These end along with the form.
   */
  // `K` ties a control to its own writer, though it appears only once.
  // oxlint-disable-next-line typescript/no-unnecessary-type-parameters
  const follow = <K extends keyof T>(key: K) =>
    controls[key].value.subscribe((value) => {
      const current = read();
      if (!current || Object.is(value, current[key])) return;

      // Marks every control as touched, so that what is wrong gets shown.
      validate();
      if (controls[key].isValid()) write[key](value);
    });
  Object.keys(controls).forEach((key) => follow(key));

  // Module to form. The editor outlives the form, so this has to be ended.
  return createDirective(() =>
    editor.draft.spec.subscribe(() => {
      const current = read();
      if (current) set(current);
    }),
  );
};
