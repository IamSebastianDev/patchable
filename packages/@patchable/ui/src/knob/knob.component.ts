import { derived, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { createTurning } from './create-turning.js';
import type { curves } from './curves.js';
import { turnable } from './turnable.directive.js';
import './knob.component.css';

type KnobProps = {
  readonly label: string;
  readonly value: WritableGrain<number>;
  readonly min: number;
  readonly max: number;
  readonly curve?: keyof typeof curves | undefined;
  readonly initial: number;
  readonly x: number;
  readonly y: number;
};

/** A knob sweeps three quarters of a circle, from seven o'clock to five. */
const SWEEP = 270;

export const Knob = ({ label, value, min, max, curve, initial, x, y }: KnobProps) => {
  const turning = createTurning({ value, min, max, curve });

  // Everything shown follows the value; the knob keeps no state of its own.
  const position = derived(value, turning.positionOf);
  const text = derived(value, (current) => String(Number(current.toPrecision(3))));
  const rotation = derived(position, (at) => `--turn: ${at * SWEEP - SWEEP / 2}deg`);
  const percent = derived(position, (at) => Math.round(at * 100));

  return html`
    <div class="knob" style="left: ${x}px; top: ${y}px">
      <button
        type="button"
        class="knob-dial"
        role="slider"
        aria-label="${label}"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="${percent}"
        aria-valuetext="${text}"
        ${turnable(turning)}
        ${on('dblclick', () => value.set(initial))}
      >
        <span class="knob-pointer" style="${rotation}"></span>
      </button>
      <span class="knob-label">${label}</span>
      <output class="knob-value">${text}</output>
    </div>
  `;
};
