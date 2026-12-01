import { bind } from '@grainular/forms';
import type { WritableGrain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { Row } from './row.component.js';
import '../../select/select.css';

type PickRowProps<T> = {
  readonly name: string;
  readonly value: WritableGrain<T>;
  readonly options: readonly string[];
  /** What the empty option stands for. */
  readonly empty?: string;
};

export const PickRow = <T>({ name, value, options, empty = 'none' }: PickRowProps<T>) =>
  Row({
    name,
    input: html`<select class="select" data-field="${name}" ${bind(value, 'change')}>
      ${options.map((option) => html`<option value="${option}">${option || empty}</option>`)}
    </select>`,
  });
