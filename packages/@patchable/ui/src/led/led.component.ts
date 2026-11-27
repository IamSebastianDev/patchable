import { combined, derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { sizedStyle } from '../shared/sized-style.js';
import type { Color } from '@patchable/spec';
import './led.component.css';
import { controlSizes } from '../layout/control-sizes.js';

type LedProps = {
  readonly label: string | Grain<string>;
  /** How lit it is, from 0 to 1. */
  readonly glow: Grain<number>;
  /** A colour of its own, rather than the theme's LED colour. */
  readonly color: Grain<Color | undefined>;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
  readonly size: Grain<number | undefined>;
  /** From square at 0 to round at 100. */
  readonly rounding: Grain<number | undefined>;
};

/** The given point is the centre of the lamp; its name hangs below. */
export const Led = (props: LedProps) => {
  const { label, glow, color, style, size, rounding } = props;

  const placed = sizedStyle({ style, size, property: '--lamp', fallback: controlSizes.led });

  return html`
    <div class="led absolute grid justify-items-center gap-1" style="${placed}">
      <span
        class="led-lamp"
        data-color="${derived(color, (chosen) => chosen || 'theme')}"
        data-tinted="${derived(color, (chosen) => Boolean(chosen))}"
        data-part="led"
        style="${derived(
          combined([glow, rounding]),
          // A corner radius of half the width is a circle.
          ([lit, round = 100]) => `--glow: ${Math.round(lit * 100) / 100}; --corner: ${round / 2}%`,
        )}"
      ></span>
      <span class="text-label tracking-widest uppercase" data-part="led-label">${label}</span>
    </div>
  `;
};
