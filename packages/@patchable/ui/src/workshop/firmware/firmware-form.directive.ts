import type { Grain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import type { Fault } from '@patchable/spec';
import { paintCode } from './paint-code.js';

type Options = {
  readonly code: NodeModel['code'];
  /** What the node runs while it has no code of its own. */
  readonly standard: string;
  /** What is wrong with the code, whose line is marked. */
  readonly fault: Grain<Fault | undefined>;
};

/**
 * Makes a form with a `code` field edit the code of a node. As with other fields,
 * a change is taken when the field is left; submitting, which Cmd or Ctrl with
 * Enter does too, takes it at once. Tab indents, and Enter keeps the indent.
 * Behind the field the same code is drawn in colour, with its lines numbered.
 */
export const firmwareForm = ({ code, standard, fault }: Options) =>
  createDirective<HTMLFormElement>((form) => {
    const field = form.querySelector('textarea')!;
    const painted = form.querySelector('[data-part="paint"]')!;
    const lines = form.querySelector('[data-part="lines"]')!;
    const repaint = () =>
      paintCode({ code: field.value, wrong: fault()?.line, paint: painted, lines });
    const show = (text: string | undefined) => {
      field.value = text ?? standard;
      repaint();
    };
    // What is the standard code, or none, is not kept with the module.
    const take = () =>
      code.set(field.value === standard || !field.value.trim() ? undefined : field.value);

    const press = (event: KeyboardEvent) => {
      const { key, metaKey, ctrlKey, shiftKey } = event;
      if (key === 'Enter' && (metaKey || ctrlKey)) {
        event.preventDefault();
        return form.requestSubmit();
      }
      const line = field.value.slice(0, field.selectionStart).split('\n').at(-1)!;
      // Shift and Tab still leave the field.
      const typed =
        key === 'Tab' && !shiftKey ? '  ' : key === 'Enter' && `\n${/^ */.exec(line)![0]}`;
      if (!typed) return;

      event.preventDefault();
      // Typed rather than set, which the field's own undo can take back.
      document.execCommand('insertText', false, typed);
    };

    const submit = (event: SubmitEvent) => {
      event.preventDefault();
      take();
    };

    const lifetime = new AbortController();
    const { signal } = lifetime;
    show(code());
    const follow = code.subscribe(show);
    const mark = fault.subscribe(repaint);
    field.addEventListener('input', repaint, { signal });
    form.addEventListener('submit', submit, { signal });
    field.addEventListener('change', take, { signal });
    field.addEventListener('keydown', press, { signal });

    return () => {
      follow();
      mark();
      lifetime.abort();
    };
  });
