import { combined, derived, grain, type Grain, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { createTurning, type Range } from '../knob/create-turning.js';
import { turnable } from '../knob/turnable.directive.js';
import { CAP_HEIGHT, SLIDER_SIZE } from './slider-size.js';
import './slider.component.css';

type SliderProps = {
  readonly label: string | Grain<string>;
  readonly value: WritableGrain<number>;
  readonly range: Grain<Range>;
  /** Where a double click puts it back to. */
  readonly initial: () => number;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: string | Grain<string>;
  /** The length of the track. The lettering below stays the same size. */
  readonly size: Grain<number | undefined>;
};

/** A knob laid out straight: the same turning, shown and dragged along a track. */
export const Slider = ({ label, value, range, initial, style, size }: SliderProps) => {
  const turning = createTurning({ value, range });
  const length = () => size() || SLIDER_SIZE;

  const placed = derived(
    combined([typeof style === 'string' ? grain(style) : style, size]),
    ([at, chosen]) => `${at}; --length: ${chosen || SLIDER_SIZE}px`,
  );
  const position = derived(
    combined([value, range]),
    ([current]) => `--at: ${turning.positionOf(current)}`,
  );
  const text = derived(value, (current) =>
    Number.isFinite(current) ? String(Number(current.toPrecision(3))) : '',
  );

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
      <output class="text-label opacity-70" data-part="slider-value">${text}</output>
    </div>
  `;
};
