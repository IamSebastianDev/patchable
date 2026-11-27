import type { Control } from '@grainular/forms';
import { html } from '@grainular/nord';
import { binding } from './binding.js';
import { Row } from './row.component.js';

type TextRowProps = {
  readonly name: string;
  readonly control: Control<string>;
};

export const TextRow = ({ name, control }: TextRowProps) =>
  Row({
    name,
    control,
    input: html`<input
      class="input"
      data-field="${name}"
      spellcheck="false"
      ${control.bind(binding)}
    />`,
  });
