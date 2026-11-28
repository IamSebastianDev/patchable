import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { colors, type Color } from '@patchable/spec';
import { checkedWhen } from '../shared/checked-when.directive.js';

type ColorPickerProps = {
  readonly value: Grain<Color>;
  readonly onPick: (color: Color) => void;
};

/** A swatch per colour a cable can have. */
export const CableColorPicker = ({ value, onPick }: ColorPickerProps) => {
  const group = crypto.randomUUID();

  return html`
    <div class="grid grid-cols-8 gap-1.5">
      ${colors.map(
        (color) => html`
          <input
            type="radio"
            name="${group}"
            class="bg-panel border-button-edge checked:outline-accent m-0 aspect-square w-full cursor-pointer appearance-none rounded-sm border p-0 checked:outline-2 checked:outline-offset-1"
            title="${color}"
            data-color="${color}"
            data-cable-color="${color}"
            ${checkedWhen(derived(value, (current) => current === color))}
            ${on('click', () => onPick(color))}
          />
        `,
      )}
    </div>
  `;
};
