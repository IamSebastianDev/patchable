import { bind } from '@grainular/forms';
import type { WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { Row } from './row.component.js';

type RangeRowProps<T> = {
  readonly name: string;
  readonly value: WritableGrain<T>;
  readonly min: number;
  readonly max: number;
  readonly quietly: Editor['quietly'];
};

/**
 * A number picked by sliding. What it does shows as it slides, and, as with a
 * drag on the canvas, only letting go is a change to undo.
 */
export const RangeRow = <T extends number | undefined>(props: RangeRowProps<T>) => {
  const { name, value, min, max, quietly } = props;
  // The value from before the slider moved.
  let from: { readonly value: T } | undefined;

  const slid = ({ currentTarget }: Event) =>
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    (currentTarget as HTMLInputElement).valueAsNumber as T;

  const preview = (event: Event) => {
    from ??= { value: value() };
    quietly(() => value.set(slid(event)));
  };

  const commit = (event: Event) => {
    const next = slid(event);
    const start = from;
    from = undefined;
    // Back unrecorded first, so that the change that counts starts from there.
    if (start) quietly(() => value.set(start.value));
    value.set(next);
  };

  return Row({
    name,
    input: html`<input
      class="accent-accent w-full cursor-pointer"
      type="range"
      min="${min}"
      max="${max}"
      data-field="${name}"
      ${bind(value, 'change')}
      ${on('input', preview)}
      ${on('change', commit)}
    />`,
  });
};
