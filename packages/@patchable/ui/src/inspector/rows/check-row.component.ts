import { bind } from '@grainular/forms';
import type { WritableGrain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { Row } from './row.component.js';

type CheckRowProps<T> = {
  readonly name: string;
  readonly value: WritableGrain<T>;
};

export const CheckRow = <T extends boolean | undefined>({ name, value }: CheckRowProps<T>) =>
  Row({
    name,
    input: html`<input
      class="accent-accent size-4 cursor-pointer justify-self-start"
      type="checkbox"
      data-field="${name}"
      ${bind(value, 'change')}
    />`,
  });
