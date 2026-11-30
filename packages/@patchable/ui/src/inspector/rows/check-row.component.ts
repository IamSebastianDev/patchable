import { bind } from '@grainular/forms';
import type { WritableGrain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { Row } from './row.component.js';

type CheckRowProps<T> = {
  readonly name: string;
  readonly value: WritableGrain<T>;
  /** What it reads as, where the field's name would not say enough. */
  readonly label?: string;
};

export const CheckRow = <T extends boolean | undefined>(props: CheckRowProps<T>) => {
  const { name, value, label = name } = props;

  return Row({
    name: label,
    input: html`<input
      class="accent-accent size-4 cursor-pointer justify-self-start"
      type="checkbox"
      data-field="${name}"
      ${bind(value, 'change')}
    />`,
  });
};
