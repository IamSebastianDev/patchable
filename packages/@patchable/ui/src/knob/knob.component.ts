import { combined, derived, grain, type Grain, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { createTurning, type Range } from './create-turning.js';
import { KNOB_SIZE } from './knob-size.js';
import { turnable } from './turnable.directive.js';
import './knob.component.css';

type KnobProps = {
  /** Plain text in a rack, a grain while the module is being designed. */
  readonly label: string | Grain<string>;
  readonly value: WritableGrain<number>;
  readonly range: Grain<Range>;
  /** Where a double click turns it back to. */
  readonly initial: () => number;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: string | Grain<string>;
  /** Across the dial. The lettering below stays the same size. */
  readonly size: Grain<number | undefined>;
};

/** A knob sweeps three quarters of a circle, from seven o'clock to five. */
const SWEEP = 270;

export const Knob = ({ label, value, range, initial, style, size }: KnobProps) => {
  const turning = createTurning({ value, range });

  // Everything shown follows the value; the knob keeps no state of its own.
  const rotation = derived(
    combined([value, range]),
    ([current]) => `--turn: ${turning.positionOf(current) * SWEEP - SWEEP / 2}deg`,
  );
  const text = derived(value, (current) =>
    Number.isFinite(current) ? String(Number(current.toPrecision(3))) : '',
  );

  // Everything about the dial is drawn in proportion to this.
  const placed = derived(
    combined([typeof style === 'string' ? grain(style) : style, size]),
    ([at, chosen]) => `${at}; --knob: ${chosen || KNOB_SIZE}px`,
  );

  // The given point is the centre of the dial, not of the whole group.
  return html`
    <div class="knob absolute grid justify-items-center gap-0.5" style="${placed}">
      <button
        type="button"
        class="knob-dial border-knob-edge focus-visible:outline-accent relative cursor-ns-resize touch-none rounded-full border-2 p-0 focus-visible:outline-2 focus-visible:outline-offset-2"
        data-part="knob-dial"
        ${turnable(turning)}
        ${on('dblclick', () => value.set(initial()))}
      >
        <span class="knob-pointer" style="${rotation}"></span>
      </button>
      <span class="text-label tracking-widest uppercase" data-part="knob-label">${label}</span>
      <output class="text-label opacity-70" data-part="knob-value">${text}</output>
    </div>
  `;
};
