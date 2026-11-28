import { createDirective } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';

type Options = {
  readonly code: NodeModel['code'];
  /** What the node runs while it has no code of its own. */
  readonly standard: string;
};

/**
 * Makes a form with a `code` field edit the code of a node. As with other fields,
 * a change is taken when the field is left; submitting, which Cmd or Ctrl with
 * Enter does too, takes it at once. Tab indents.
 */
export const firmwareForm = ({ code, standard }: Options) =>
  createDirective<HTMLFormElement>((form) => {
    const field = form.querySelector('textarea')!;
    const show = (text: string | undefined) => (field.value = text ?? standard);
    // What is the standard code, or none, is not kept with the module.
    const take = () =>
      code.set(field.value === standard || !field.value.trim() ? undefined : field.value);

    const press = (event: KeyboardEvent) => {
      const { key, metaKey, ctrlKey, shiftKey } = event;
      if (key === 'Enter' && (metaKey || ctrlKey)) {
        event.preventDefault();
        return form.requestSubmit();
      }
      // Shift and Tab still leave the field.
      if (key !== 'Tab' || shiftKey) return;

      event.preventDefault();
      field.setRangeText('  ', field.selectionStart, field.selectionEnd, 'end');
    };

    const submit = (event: SubmitEvent) => {
      event.preventDefault();
      take();
    };

    const lifetime = new AbortController();
    const { signal } = lifetime;
    show(code());
    const follow = code.subscribe(show);
    form.addEventListener('submit', submit, { signal });
    field.addEventListener('change', take, { signal });
    field.addEventListener('keydown', press, { signal });

    return () => {
      follow();
      lifetime.abort();
    };
  });
