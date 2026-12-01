import { combined, derived, grain, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { sizedStyle } from '../shared/sized-style.js';
import type { Color } from '@patchable/spec';
import './led.component.css';
import { controlSizes } from '../layout/control-sizes.js';

type LedProps = {
  /** How lit it is, from 0 to 1. */
  readonly glow: Grain<number>;
  /** A colour of its own, rather than the theme's LED colour. */
  readonly color: Grain<Color | undefined>;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
  readonly size: Grain<number | undefined>;
  /** From square at 0 to round at 100. */
  readonly rounding: Grain<number | undefined>;
  readonly hidden?: Grain<boolean> | undefined;
  /** What a glow below zero shines in. */
  readonly negative?: Grain<Color | undefined> | undefined;
};

/** The given point is the centre of the lamp. */
export const Led = (props: LedProps) => {
  const { glow, color, style, size, rounding, negative = grain(undefined) } = props;
  const { hidden = grain(false) } = props;

  const placed = sizedStyle({ style, size, property: '--lamp', fallback: controlSizes.led });

  return html`
    <div
      class="led absolute grid justify-items-center gap-1"
      data-hidden="${hidden}"
      style="${placed}"
    >
      <span
        class="led-lamp"
        data-color="${derived(color, (chosen) => chosen || 'theme')}"
        data-tinted="${derived(color, (chosen) => Boolean(chosen))}"
        data-part="led"
        style="${derived(
          combined([glow, rounding]),
          // A corner radius of half the width is a circle.
          ([lit, round = 100]) =>
            `--glow: ${Math.round(Math.max(0, lit) * 100) / 100}; --below: ${Math.round(Math.max(0, -lit) * 100) / 100}; --corner: ${round / 2}%`,
        )}"
      >
        <span
          class="led-below"
          data-light="${derived(negative, (chosen) => chosen || 'signal')}"
        ></span>
      </span>
    </div>
  `;
};
