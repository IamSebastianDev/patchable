import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { screwHeads, type ScrewHead } from '@patchable/spec';

type ScrewPickerProps = {
  readonly value: Grain<ScrewHead>;
  readonly onPick: (head: ScrewHead) => void;
};

/** A button per kind of screw, each wearing its own in a hole like a panel's. */
export const ScrewPicker = ({ value, onPick }: ScrewPickerProps) => html`
  <div class="flex gap-1">
    ${screwHeads.map(
      (head) => html`
        <button
          type="button"
          class="border-button-edge bg-button data-[selected=true]:border-accent relative size-10 cursor-pointer rounded-lg border p-0"
          title="${head} screws"
          data-screws="${head}"
          data-selected="${derived(value, (current) => current === head)}"
          ${on('click', () => onPick(head))}
        >
          <span class="absolute top-3.5 left-3 h-2 w-3 rounded-full" data-part="hole"></span>
        </button>
      `,
    )}
  </div>
`;
