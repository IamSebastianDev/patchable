import { bind } from '@grainular/forms';
import type { WritableGrain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { Row } from './row.component.js';

type TextRowProps<T> = {
  readonly name: string;
  readonly value: WritableGrain<T>;
};

/** A change is taken when the field is left or confirmed, not on every key. */
export const TextRow = <T extends string | undefined>({ name, value }: TextRowProps<T>) =>
  Row({
    name,
    input: html`<input
      class="input"
      data-field="${name}"
      spellcheck="false"
      ${bind(value, 'change')}
    />`,
  });
