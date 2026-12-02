import { combined, derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ButtonHandling } from './button-handling.js';
import { pushable } from './pushable.directive.js';
import type { Lamp } from '../control/lamp.js';
import { ControlHint } from '../shared/control-hint.component.js';
import { floating } from '../shared/floating.directive.js';
import './button.component.css';

type ButtonProps = ButtonHandling & {
  readonly name: Grain<string>;
  readonly description: Grain<string | undefined>;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
  readonly shape: Grain<'round' | 'square' | undefined>;
  /** Across, in panel pixels, where not as its shape comes. */
  readonly size: Grain<number | undefined>;
  /** Light that shines through its cap. */
  readonly lamp?: Lamp | undefined;
};

/** How large each shape comes, in panel pixels. */
const comes = { round: 32, square: 24 };

/** A round cap in a collar, or a square pad, centred on its place. */
export const Button = (props: ButtonProps) => {
  const { name, description, down, style, shape, size, lamp } = props;
  // Scaled as a whole, so that it keeps the proportions each finish gives it.
  const placed = derived(combined([style, shape, size]), ([at, chosen, across]) =>
    across ? `${at}; scale: ${across / comes[chosen || 'round']}` : at,
  );

  return html`
    <button
      type="button"
      class="push"
      data-part="button"
      data-down="${down}"
      data-clear="${Boolean(lamp)}"
      data-lit="${lamp ? derived(lamp.glow, (glow) => glow > 0.1) : false}"
      data-shape="${derived(shape, (chosen) => chosen || 'round')}"
      style="${placed}"
      ${pushable(props)}
    >
      <span class="sr-only">${name}</span>
      <span class="push-cap">
        ${
          lamp
            ? html`<span
                class="push-light"
                data-part="button-light"
                data-light="${derived(lamp.color, (chosen) => chosen || 'cobalt')}"
                style="${derived(lamp.glow, (glow) => `opacity: ${Math.sqrt(Math.max(0, glow))}`)}"
              ></span>`
            : ''
        }
      </span>
      <span class="control-popover" popover="manual" data-axis="inline" ${floating}>
        ${ControlHint({ name, description })}
      </span>
    </button>
  `;
};
