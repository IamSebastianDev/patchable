import { derived, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { colors, type Color } from '@patchable/spec';
import { DEFAULT_COLOR } from '../../panel/default-color.js';

/**
 * A swatch per colour, each wearing its own. Not a `Row`, whose label would pass
 * a click on its text to the first of them.
 */
export const ColorRow = ({ value }: { readonly value: WritableGrain<Color | undefined> }) => html`
  <div class="grid grid-cols-[5rem_1fr] items-start gap-2">
    <span class="text-muted text-xs">color</span>
    <div class="grid grid-cols-8 gap-1.5">
      ${colors.map(
        (color) => html`
          <button
            type="button"
            class="bg-panel border-button-edge data-[selected=true]:outline-accent aspect-square cursor-pointer rounded-sm border p-0 data-[selected=true]:outline-2 data-[selected=true]:outline-offset-1"
            title="${color}"
            data-color="${color}"
            data-swatch="${color}"
            data-selected="${derived(value, (chosen) => (chosen ?? DEFAULT_COLOR) === color)}"
            ${on('click', () => value.set(color))}
          ></button>
        `,
      )}
    </div>
  </div>
`;
