import { combined, derived, grain, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Color } from '@patchable/spec';
import { LED_SIZE } from './led-size.js';
import './led.component.css';

type LedProps = {
  readonly label: string | Grain<string>;
  /** How lit it is, from 0 to 1. */
  readonly glow: Grain<number>;
  /** A colour of its own, rather than the theme's LED colour. */
  readonly color: Grain<Color | undefined>;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: string | Grain<string>;
  readonly size: Grain<number | undefined>;
};

/** The given point is the centre of the lamp; its name hangs below. */
export const Led = ({ label, glow, color, style, size }: LedProps) => {
  const placed = derived(
    combined([typeof style === 'string' ? grain(style) : style, size]),
    ([at, chosen]) => `${at}; --lamp: ${chosen || LED_SIZE}px`,
  );

  return html`
    <div class="led absolute grid justify-items-center gap-1" style="${placed}">
      <span
        class="led-lamp"
        data-color="${derived(color, (chosen) => chosen || 'theme')}"
        data-tinted="${derived(color, (chosen) => Boolean(chosen))}"
        data-part="led"
        style="${derived(glow, (lit) => `--glow: ${Math.round(lit * 100) / 100}`)}"
      ></span>
      <span class="text-label tracking-widest uppercase" data-part="led-label">${label}</span>
    </div>
  `;
};
