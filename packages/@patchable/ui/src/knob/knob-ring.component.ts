import { html } from '@grainular/nord';

/** Three quarters of a circle, from seven o'clock round to five. */
const ARC = 'M 16.8 83.2 A 47 47 0 1 1 83.2 83.2';

/**
 * A ring of light around a dial, lit as far as its `--at`, from 0 to 1. Plain
 * strokes: masks and filters here, on a panel full of knobs, made the rack slow.
 */
export const KnobRing = () => html`
  <svg class="knob-ring" viewBox="0 0 100 100">
    <path class="knob-ring-track" d="${ARC}"></path>
    <g class="knob-ring-light">
      <path class="knob-ring-glow" pathLength="270" d="${ARC}"></path>
      <path class="knob-ring-fill" pathLength="270" d="${ARC}"></path>
    </g>
  </svg>
`;
