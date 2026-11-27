import type { Control } from '@grainular/forms';
import { html } from '@grainular/nord';
import { binding } from './binding.js';
import { Row } from './row.component.js';

type NumberRowProps = {
  readonly name: string;
  readonly control: Control<number | null>;
};

export const NumberRow = ({ name, control }: NumberRowProps) =>
  Row({
    name,
    control,
    input: html`<input
      class="input"
      type="number"
      step="any"
      data-field="${name}"
      ${control.bind(binding)}
    />`,
  });
