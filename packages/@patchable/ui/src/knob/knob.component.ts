import { combined, derived, grain, type Grain, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { KnobStyle, Readout, ValueFormat } from '@patchable/spec';
import { sizedStyle } from '../shared/sized-style.js';
import { readout } from '../shared/readout.js';
import '../shared/readout.css';
import { createTurning, type Range } from './create-turning.js';
import { turnable } from './turnable.directive.js';
import './knob.component.css';
import './knob-styles.css';
import { KnobRing } from './knob-ring.component.js';
import { controlSizes } from '../layout/control-sizes.js';

type KnobProps = {
  readonly value: WritableGrain<number>;
  readonly range: Grain<Range>;
  /** Where a double click turns it back to. */
  readonly initial: () => number;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
  /** Across the dial. The value below stays the same size. */
  readonly size: Grain<number | undefined>;
  /** When the value is printed; left out, on hover. */
  readonly shown: Grain<Readout | undefined>;
  readonly format: Grain<ValueFormat | undefined>;
  /** The shape of the dial. */
  readonly look?: Grain<KnobStyle | undefined> | undefined;
};

const plain = grain<KnobStyle | undefined>(undefined);

/** A knob sweeps three quarters of a circle, from seven o'clock to five. */
const SWEEP = 270;

export const Knob = (props: KnobProps) => {
  const { value, range, initial, style, size, shown, format, look = plain } = props;
  const turning = createTurning({ value, range });

  // Everything shown follows the value; the knob keeps no state of its own.
  const rotation = derived(combined([value, range]), ([current]) => {
    const at = turning.positionOf(current);

    return `--turn: ${at * SWEEP - SWEEP / 2}deg; --at: ${at}`;
  });
  const text = readout({ value, format });

  const placed = sizedStyle({ style, size, property: '--knob', fallback: controlSizes.knob });

  // The given point is the centre of the dial, not of the whole group.
  return html`
    <div
      class="knob absolute grid justify-items-center gap-0.5"
      data-style="${derived(look, (chosen) => chosen || 'standard')}"
      style="${placed}"
    >
      <button
        type="button"
        class="knob-dial border-knob-edge focus-visible:outline-accent relative cursor-ns-resize touch-none rounded-full border-2 p-0 focus-visible:outline-2 focus-visible:outline-offset-2"
        data-part="knob-dial"
        style="${rotation}"
        ${turnable(turning)}
        ${on('dblclick', () => value.set(initial()))}
      >
        ${KnobRing()}
        <span class="knob-body" style="${rotation}"></span>
        <span class="knob-pointer" style="${rotation}"></span>
      </button>
      <output
        class="readout text-label"
        data-readout="${derived(shown, (when) => when || 'hover')}"
        data-part="knob-value"
      >
        ${text}
      </output>
    </div>
  `;
};
