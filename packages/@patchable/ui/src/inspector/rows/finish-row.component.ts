import { derived, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Finish } from '@patchable/spec';
import { DEFAULT_FINISH } from '../../panel/default-finish.js';
import '../../workshop/workshop.component.css';

/** The finishes there is a drawing for; `lit` joins them once it has one. */
const drawn: readonly Finish[] = ['machined', 'print'];

export const FinishRow = ({ value }: { readonly value: WritableGrain<Finish | undefined> }) => html`
  <div class="grid grid-cols-[5rem_1fr] items-center gap-2">
    <span class="text-muted text-xs">finish</span>
    <div class="grid grid-cols-2 gap-1.5">
      ${drawn.map(
        (finish) => html`
          <button
            type="button"
            class="tool data-[selected=true]:outline-accent data-[selected=true]:outline-2"
            data-finish-pick="${finish}"
            data-selected="${derived(value, (chosen) => (chosen ?? DEFAULT_FINISH) === finish)}"
            ${on('click', () => value.set(finish))}
          >
            ${finish}
          </button>
        `,
      )}
    </div>
  </div>
`;
