import { combined, type Grain, type WritableGrain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';
import type { ValueFormat } from '@patchable/spec';
import type { ControlRange } from '@patchable/spec';
import { formatValue } from './format-value.js';
import { parseValue } from './parse-value.js';

type Options = {
  readonly value: WritableGrain<number>;
  readonly range: Grain<ControlRange>;
  readonly format: Grain<ValueFormat | undefined>;
};

/** Keeps a text field and a value in step: it shows it, and typing sets it. */
export const typedValue = ({ value, range, format }: Options) =>
  createDirective<HTMLInputElement>((field) => {
    const lifetime = new AbortController();
    const { signal } = lifetime;

    const print = () => {
      field.value = formatValue(value(), format() || undefined);
      field.size = Math.max(3, field.value.length);
    };

    // A field left holding something else than a value gets the value back.
    const take = () => {
      const { min, max, whole } = range();
      const current = value();
      const typed = parseValue({ text: field.value, format: format() || undefined, current });

      if (typed !== undefined) {
        const within = Math.min(Math.max(min, max), Math.max(Math.min(min, max), typed));
        value.set(whole ? Math.round(within) : within);
      }
      print();
    };
    const keys = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== 'Escape') return;

      event.stopPropagation();
      if (event.key === 'Escape') print();
      field.blur();
    };

    const followed = combined([value, format]).subscribe(() => {
      if (document.activeElement !== field) print();
    });
    print();

    field.addEventListener('focus', () => field.select(), { signal });
    field.addEventListener('change', take, { signal });
    field.addEventListener('keydown', keys, { signal });

    return () => {
      followed();
      lifetime.abort();
    };
  });
