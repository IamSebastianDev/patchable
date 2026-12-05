import type { ControlRange } from '@patchable/spec';
import { combined, derived, grain, type Grain, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { KnobStyle, ValueFormat } from '@patchable/spec';
import { sizedStyle } from '../shared/sized-style.js';
import { ValuePopover } from '../shared/value-popover.component.js';
import { createTurning } from './create-turning.js';
import { turnable } from './turnable.directive.js';
import type { Lamp } from '../control/lamp.js';
import './knob.component.css';
import './knob-styles.css';
import { controlSizes } from '../layout/control-sizes.js';

type KnobProps = {
  /** Its control id, which a right click on it is told apart by. */
  readonly id: Grain<string>;
  readonly name: Grain<string>;
  readonly description: Grain<string | undefined>;
  readonly value: WritableGrain<number>;
  readonly range: Grain<ControlRange>;
  /** Where a double click turns it back to. */
  readonly initial: () => number;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
  /** Across the dial. The value below stays the same size. */
  readonly size: Grain<number | undefined>;
  readonly format: Grain<ValueFormat | undefined>;
  /** The shape of the dial. */
  readonly look?: Grain<KnobStyle | undefined> | undefined;
  /** Taken and left alone: only a slider carries a light. */
  readonly lamp?: Lamp | undefined;
};

const plain = grain<KnobStyle | undefined>(undefined);

/** A knob sweeps three quarters of a circle, from seven o'clock to five. */
const SWEEP = 270;

export const Knob = (props: KnobProps) => {
  const { id, name, description, value, range, initial, style, size, format, look = plain } = props;
  const turning = createTurning({ value, range });

  // Everything shown follows the value; the knob keeps no state of its own.
  const rotation = derived(combined([value, range]), ([current]) => {
    const at = turning.positionOf(current);

    return `--turn: ${at * SWEEP - SWEEP / 2}deg; --at: ${at}`;
  });

  const placed = sizedStyle({ style, size, property: '--knob', fallback: controlSizes.knob });

  // The given point is the centre of the dial, not of the whole group.
  return html`
    <div
      class="knob absolute grid justify-items-center gap-0.5"
      data-knob="${id}"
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
        <span class="sr-only">${name}</span>
        <span class="knob-body" style="${rotation}"></span>
        <span class="knob-pointer" style="${rotation}"></span>
      </button>
      ${ValuePopover({ name, description, value, range, format, part: 'knob-value' })}
    </div>
  `;
};
