import { bind } from '@grainular/forms';
import type { Grain, WritableGrain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { Row } from './row.component.js';

type NumberRowProps<T> = {
  readonly name: string;
  readonly value: WritableGrain<T>;
  /** What applies while the field is empty. */
  readonly placeholder?: number | Grain<string> | undefined;
};

export const NumberRow = <T>({ name, value, placeholder }: NumberRowProps<T>) =>
  Row({
    name,
    input: html`<input
      class="input"
      type="number"
      step="any"
      data-field="${name}"
      placeholder="${placeholder ?? ''}"
      ${bind(value, 'change')}
    />`,
  });
