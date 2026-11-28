import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { screwHeads, type ScrewHead } from '@patchable/spec';
import { checkedWhen } from '../shared/checked-when.directive.js';

type ScrewPickerProps = {
  readonly value: Grain<ScrewHead>;
  readonly onPick: (head: ScrewHead) => void;
};

/** A radio per kind of screw, each wearing its own in a hole like a panel's. */
export const ScrewPicker = ({ value, onPick }: ScrewPickerProps) => {
  const group = crypto.randomUUID();

  return html`
    <div class="flex gap-1">
      ${screwHeads.map(
        (head) => html`
          <label
            class="border-button-edge bg-button has-checked:border-accent has-focus-visible:outline-accent relative size-10 cursor-pointer rounded-lg border has-focus-visible:outline-2"
            title="${head} screws"
            data-screws="${head}"
          >
            <input
              class="sr-only"
              type="radio"
              name="${group}"
              ${checkedWhen(derived(value, (current) => current === head))}
              ${on('click', () => onPick(head))}
            />
            <span class="absolute top-3.5 left-3 h-2 w-3 rounded-full" data-part="hole"></span>
          </label>
        `,
      )}
    </div>
  `;
};
