import { derived } from '@grainular/grains';
import type { WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { Row } from './row.component.js';

type Props = { readonly value: WritableGrain<string | string[] | undefined> };

/** Commas name several lamps behind one cap, each keeping its own colour. */
export const LampRow = ({ value }: Props) =>
  Row({
    name: 'lamp',
    input: html`<input
      class="input"
      data-field="lamp"
      value="${derived(value, (ids) => [ids].flat().filter(Boolean).join(', '))}"
      ${on('change', (event: Event) => {
        if (!(event.target instanceof HTMLInputElement)) return;

        const { value: text } = event.target;
        const ids = text
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean);
        value.set(ids.length > 1 ? ids : ids[0]);
      })}
    />`,
  });
