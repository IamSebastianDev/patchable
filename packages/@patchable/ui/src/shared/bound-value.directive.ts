import type { Grain } from '@grainular/grains';
import { mounted } from '@grainular/nord';
import { isFormControl } from './is-form-control.js';

/**
 * Keeps the `value` property of a form control equal to a grain. The attribute
 * is not enough: once someone has typed, it no longer reaches what is shown.
 * Waits until mounted, so that the options of a `<select>` exist.
 */
export const boundValue = (value: Grain<string>) =>
  mounted((node) => {
    if (!isFormControl(node)) return () => undefined;

    // Writing the same text again would move the caret of whoever is typing.
    const show = (next: string) => {
      if (node.value !== next) node.value = next;
    };

    show(value());
    return value.subscribe(show);
  });
