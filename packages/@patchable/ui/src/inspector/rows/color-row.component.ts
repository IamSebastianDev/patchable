import { derived, type Grain, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { colors, type Color } from '@patchable/spec';
import { DEFAULT_COLOR } from '../../panel/default-color.js';

type ColorRowProps = {
  readonly value: WritableGrain<Color | undefined>;
  /** The colour that applies while none is picked. */
  readonly fallback?: Color;
  /**
   * The colour of the module, for something printed on it: offers its second ink
   * as the choice of no colour of its own.
   */
  readonly inkOf?: Grain<Color | undefined>;
};

const swatch =
  'border-button-edge data-[selected=true]:outline-accent aspect-square cursor-pointer rounded-sm border p-0 data-[selected=true]:outline-2 data-[selected=true]:outline-offset-1';

/**
 * A swatch per colour, each wearing its own. Not a `Row`, whose label would pass
 * a click on its text to the first of them.
 */
export const ColorRow = ({ value, fallback, inkOf }: ColorRowProps) => {
  const ink =
    inkOf &&
    html`<button
      type="button"
      class="bg-art ${swatch}"
      title="the module's ink"
      data-color="${derived(inkOf, (chosen) => chosen ?? DEFAULT_COLOR)}"
      data-swatch="ink"
      data-selected="${derived(value, (chosen) => !chosen)}"
      ${on('click', () => value.set(undefined))}
    ></button>`;

  return html`
    <div class="grid grid-cols-[5rem_1fr] items-start gap-2">
      <span class="text-muted text-xs">color</span>
      <div class="grid grid-cols-8 gap-1.5">
        ${ink ?? ''}
        ${colors.map(
          (color) => html`
            <button
              type="button"
              class="bg-panel ${swatch}"
              title="${color}"
              data-color="${color}"
              data-swatch="${color}"
              data-selected="${derived(value, (chosen) => (chosen ?? fallback) === color)}"
              ${on('click', () => value.set(color))}
            ></button>
          `,
        )}
      </div>
    </div>
  `;
};
