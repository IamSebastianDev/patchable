import type { Control } from '@grainular/forms';
import type { Grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import { binding } from './binding.js';
import { Row } from './row.component.js';

type PickRowProps<T extends string> = {
  readonly name: string;
  readonly control: Control<T>;
  readonly options: Grain<string[]>;
  /** What the empty option stands for. */
  readonly empty?: string;
};

export const PickRow = <T extends string>({
  name,
  control,
  options,
  empty = 'none',
}: PickRowProps<T>) =>
  Row({
    name,
    control,
    input: html`<select class="input" data-field="${name}" ${control.bind(binding)}>
      ${$each(options).$as((option) => html`<option value="${option}">${option || empty}</option>`)}
    </select>`,
  });
