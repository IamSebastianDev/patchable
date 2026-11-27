import { derived, type Grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import type { MeterStyle } from '@patchable/spec';
import type { MeterReading } from './meter-reading.js';
import '../led/led.component.css';
import './meter.component.css';

type MeterProps = MeterReading & {
  /** How it is drawn; left out, as one elongated LED. */
  readonly look: Grain<MeterStyle | undefined>;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
};

/** How many LEDs each style is made of. */
const lamps: Readonly<Record<MeterStyle, number>> = { full: 1, segmented: 8, circular: 9 };

/** One LED of the meter; `step` counts up from the one that lights first. */
const lamp = (step: number) => html`
  <span class="led-lamp" data-tinted="true" style="--step: ${step}"></span>
`;

/** LEDs that light one after another with the level, centred on its place. */
export const Meter = ({ level, text, state, look, style }: MeterProps) => {
  const chosen = derived(look, (picked) => picked || 'full');
  const steps = derived(chosen, (name) => Array.from({ length: lamps[name] }, (_, step) => step));

  return html`
    <div
      class="meter"
      data-part="meter"
      data-state="${state}"
      data-look="${chosen}"
      style="${style}"
    >
      <div class="meter-gauge" style="${derived(level, (full) => `--level: ${Math.min(1, full)}`)}">
        ${$each(steps).$as(lamp)}
      </div>
      <output class="meter-text text-label" data-part="meter-text">${text}</output>
    </div>
  `;
};
