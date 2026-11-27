import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { cableMaterials, colors, type CableLook } from '@patchable/spec';
import '../workshop/workshop.component.css';

type LookPickerProps = {
  readonly value: Grain<CableLook>;
  readonly onPick: (changes: Partial<CableLook>) => void;
};

/** What a cable is made of, and its colour. */
export const LookPicker = ({ value, onPick }: LookPickerProps) => html`
  <div class="grid gap-2">
    <div class="flex flex-wrap gap-1">
      ${cableMaterials.map(
        (material) => html`
          <button
            type="button"
            class="tool data-[selected=true]:outline-accent data-[selected=true]:outline-2"
            data-material-pick="${material}"
            data-selected="${derived(value, (look) => look.material === material)}"
            ${on('click', () => onPick({ material }))}
          >
            ${material}
          </button>
        `,
      )}
    </div>
    <div class="grid grid-cols-8 gap-1.5">
      ${colors.map(
        (color) => html`
          <button
            type="button"
            class="bg-panel border-button-edge data-[selected=true]:outline-accent aspect-square cursor-pointer rounded-sm border p-0 data-[selected=true]:outline-2 data-[selected=true]:outline-offset-1"
            title="${color}"
            data-color="${color}"
            data-cable-color="${color}"
            data-selected="${derived(value, (look) => look.color === color)}"
            ${on('click', () => onPick({ color }))}
          ></button>
        `,
      )}
    </div>
  </div>
`;
