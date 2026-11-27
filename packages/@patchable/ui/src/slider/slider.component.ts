import { combined, derived, type Grain, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Readout } from '@patchable/spec';
import { sizedStyle } from '../shared/sized-style.js';
import { readout } from '../shared/readout.js';
import '../shared/readout.css';
import { createTurning, type Range } from '../knob/create-turning.js';
import { turnable } from '../knob/turnable.directive.js';
import './slider.component.css';

/** As tall as the cap is drawn, which the travel along the track leaves room for. */
const CAP_HEIGHT = 12;
import { controlSizes } from '../layout/control-sizes.js';

type SliderProps = {
  readonly label: string | Grain<string>;
  readonly value: WritableGrain<number>;
  readonly range: Grain<Range>;
  /** Where a double click puts it back to. */
  readonly initial: () => number;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
  /** The length of the track. The lettering below stays the same size. */
  readonly size: Grain<number | undefined>;
  /** When the value is printed; left out, on hover. */
  readonly shown: Grain<Readout | undefined>;
};

/** A knob laid out straight: the same turning, shown and dragged along a track. */
export const Slider = (props: SliderProps) => {
  const { label, value, range, initial, style, size, shown } = props;
  const turning = createTurning({ value, range });
  const length = () => size() || controlSizes.slider;

  const placed = sizedStyle({ style, size, property: '--length', fallback: controlSizes.slider });
  const position = derived(
    combined([value, range]),
    ([current]) => `--at: ${turning.positionOf(current)}`,
  );
  const text = readout(value);

  // The given point is the middle of the track. The cap follows the pointer.
  return html`
    <div class="slider absolute grid justify-items-center gap-1" style="${placed}">
      <button
        type="button"
        class="slider-track focus-visible:outline-accent relative w-5.5 cursor-ns-resize touch-none border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2"
        data-part="slider-track"
        ${turnable(turning, () => length() - CAP_HEIGHT)}
        ${on('dblclick', () => value.set(initial()))}
      >
        <span class="slider-cap" style="${position}" data-part="slider-cap"></span>
      </button>
      <span class="text-label tracking-widest uppercase" data-part="slider-label">${label}</span>
      <output
        class="readout text-label"
        data-readout="${derived(shown, (when) => when || 'hover')}"
        data-part="slider-value"
      >
        ${text}
      </output>
    </div>
  `;
};
