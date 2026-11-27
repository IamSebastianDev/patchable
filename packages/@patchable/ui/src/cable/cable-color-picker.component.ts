import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { colors, type Color } from '@patchable/spec';

type ColorPickerProps = {
  readonly value: Grain<Color>;
  readonly onPick: (color: Color) => void;
};

/** A swatch per colour a cable can have. */
export const CableColorPicker = ({ value, onPick }: ColorPickerProps) => html`
  <div class="grid grid-cols-8 gap-1.5">
    ${colors.map(
      (color) => html`
        <button
          type="button"
          class="bg-panel border-button-edge data-[selected=true]:outline-accent aspect-square cursor-pointer rounded-sm border p-0 data-[selected=true]:outline-2 data-[selected=true]:outline-offset-1"
          title="${color}"
          data-color="${color}"
          data-cable-color="${color}"
          data-selected="${derived(value, (current) => current === color)}"
          ${on('click', () => onPick(color))}
        ></button>
      `,
    )}
  </div>
`;
