import { derived, type Grain, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { colors, type Color } from '@patchable/spec';
import { checkedWhen } from '../../shared/checked-when.directive.js';
import { DEFAULT_COLOR } from '../../panel/default-color.js';

type ColorRowProps = {
  readonly value: WritableGrain<Color | undefined>;
  /** What it is the colour of. */
  readonly name?: string;
  /** The colour that applies while none is picked. */
  readonly fallback?: Color;
  /** Which of a colour's tones the swatches show. */
  readonly tone?: 'bg-panel' | 'bg-glow';
  /** Offers having no colour of its own, shown as what applies then. */
  readonly unset?: {
    readonly title: string;
    /** The utility that fills the swatch with it. */
    readonly fill: 'bg-art' | 'bg-glow' | 'bg-knob' | 'bg-led' | 'bg-panel-ink';
    /** The colour of the module, which decides what that is. */
    readonly of: Grain<Color | undefined>;
  };
};

const swatch =
  'border-button-edge checked:outline-accent m-0 aspect-square w-full cursor-pointer appearance-none rounded-sm border p-0 checked:outline-2 checked:outline-offset-1';

/**
 * A swatch per colour, each wearing its own. Not a `Row`, whose label would pass
 * a click on its text to the first of them.
 */
export const ColorRow = (props: ColorRowProps) => {
  const { value, name = 'color', fallback, tone = 'bg-panel', unset } = props;
  // One set of radios to a row, however many rows there are.
  const group = crypto.randomUUID();
  const none =
    unset &&
    html`<input
      type="radio"
      name="${group}"
      class="${unset.fill} ${swatch}"
      title="${unset.title}"
      data-color="${derived(unset.of, (chosen) => chosen ?? DEFAULT_COLOR)}"
      data-swatch="unset"
      ${checkedWhen(derived(value, (chosen) => !chosen))}
      ${on('click', () => value.set(undefined))}
    />`;

  return html`
    <div class="grid grid-fields items-start gap-2" data-colors="${name}">
      <span class="text-muted text-xs">${name}</span>
      <div class="grid grid-cols-8 gap-1.5">
        ${none ?? ''}
        ${colors.map(
          (color) => html`
            <input
              type="radio"
              name="${group}"
              class="${tone} ${swatch}"
              title="${color}"
              data-color="${color}"
              data-swatch="${color}"
              ${checkedWhen(derived(value, (chosen) => (chosen ?? fallback) === color))}
              ${on('click', () => value.set(color))}
            />
          `,
        )}
      </div>
    </div>
  `;
};
