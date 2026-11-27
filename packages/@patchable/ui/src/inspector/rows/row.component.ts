import { $controlErrors, type Control } from '@grainular/forms';
import { html, type ComponentFragment } from '@grainular/nord';

type RowProps<T> = {
  readonly name: string;
  readonly control: Control<T>;
  readonly input: ComponentFragment;
};

/** A labelled input, with what is wrong with it underneath. */
export const Row = <T>({ name, control, input }: RowProps<T>) => html`
  <label class="grid grid-cols-[5rem_1fr] items-center gap-2">
    <span class="text-muted text-xs">${name}</span>
    ${input}
  </label>
  ${$controlErrors(
    control,
    (message) => html`<small class="text-danger" data-error="${name}">${message}</small>`,
  )}
`;
