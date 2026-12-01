import { derived, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { type Finish, finishes } from '@patchable/spec';
import { DEFAULT_FINISH } from '../../panel/default-finish.js';
import { checkedWhen } from '../../shared/checked-when.directive.js';
import '../../workshop/workshop.component.css';

export const FinishRow = ({ value }: { readonly value: WritableGrain<Finish | undefined> }) => {
  const group = crypto.randomUUID();

  return html`
    <div class="grid grid-fields items-center gap-2">
      <span class="text-muted text-xs">finish</span>
      <div class="flex flex-wrap gap-1.5">
        ${finishes.map(
          (finish) => html`
            <label class="tool choice relative flex flex-auto items-center justify-center px-1!">
              <input
                class="sr-only"
                type="radio"
                name="${group}"
                data-finish-pick="${finish}"
                ${checkedWhen(derived(value, (chosen) => (chosen ?? DEFAULT_FINISH) === finish))}
                ${on('click', () => value.set(finish))}
              />
              ${finish}
            </label>
          `,
        )}
      </div>
    </div>
  `;
};
