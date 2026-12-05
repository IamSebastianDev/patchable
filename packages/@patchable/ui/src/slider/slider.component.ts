import type { ControlRange } from '@patchable/spec';
import { combined, derived, type Grain, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { SliderStyle, ValueFormat } from '@patchable/spec';
import { scaleOf } from '../shared/scale-of.js';
import { sizedStyle } from '../shared/sized-style.js';
import { ValuePopover } from '../shared/value-popover.component.js';
import { createTurning } from '../knob/create-turning.js';
import { turnable } from '../knob/turnable.directive.js';
import type { Lamp } from '../control/lamp.js';
import './slider.component.css';

/** As tall as the cap is drawn, which the travel along the track leaves room for. */
const capHeights: Readonly<Record<SliderStyle, number>> = { standard: 12, upright: 20 };
import { controlSizes } from '../layout/control-sizes.js';

type SliderProps = {
  readonly name: Grain<string>;
  readonly value: WritableGrain<number>;
  readonly range: Grain<ControlRange>;
  /** Where a double click puts it back to. */
  readonly initial: () => number;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
  /** The length of the track. */
  readonly size: Grain<number | undefined>;
  readonly format: Grain<ValueFormat | undefined>;
  /** The shape of its track and cap. */
  readonly look: Grain<SliderStyle | undefined>;
  /** A light in its cap. */
  readonly lamp?: Lamp | undefined;
};

/** A knob laid out straight: the same turning, shown and dragged along a track. */
export const Slider = (props: SliderProps) => {
  const { name, value, range, initial, style, size, format, look, lamp } = props;
  const turning = createTurning({ value, range });
  const length = () => size() || controlSizes.slider;
  const shape = () => look() || 'standard';

  const placed = sizedStyle({ style, size, property: '--length', fallback: controlSizes.slider });
  const position = derived(
    combined([value, range]),
    ([current]) => `--at: ${turning.positionOf(current)}`,
  );

  // The given point is the middle of the track. The cap follows the pointer, so
  // its travel is measured as it is on screen, however far the panel is zoomed.
  return html`
    <div
      class="slider absolute grid justify-items-center gap-1"
      data-style="${derived(look, (chosen) => chosen || 'standard')}"
      data-lit="${lamp ? derived(lamp.glow, (glow) => glow > 0.1) : false}"
      style="${placed}"
    >
      <button
        type="button"
        class="slider-track focus-visible:outline-accent relative w-5.5 cursor-ns-resize touch-none border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2"
        data-part="slider-track"
        style="${position}"
        ${turnable(turning, (track) => (length() - capHeights[shape()]) * scaleOf(track))}
        ${on('dblclick', () => value.set(initial()))}
      >
        <span class="sr-only">${name}</span>
        <span class="slider-cap" style="${position}" data-part="slider-cap">
          ${
            lamp
              ? html`<span
                  class="slider-light"
                  data-part="slider-light"
                  data-light="${derived(lamp.color, (chosen) => chosen || 'chalk')}"
                  style="${derived(lamp.glow, (glow) => `opacity: ${0.15 + glow * 0.85}`)}"
                ></span>`
              : ''
          }
        </span>
      </button>
      ${ValuePopover({ name, value, range, format, part: 'slider-value' })}
    </div>
  `;
};
