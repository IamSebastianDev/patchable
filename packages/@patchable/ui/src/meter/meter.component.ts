import { derived, type Grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import type { Color, MeterStyle } from '@patchable/spec';
import { floating } from '../shared/floating.directive.js';
import type { MeterReading } from './meter-reading.js';
import '../led/led.component.css';
import './meter.component.css';
import '../shared/value-popover.css';

type MeterProps = MeterReading & {
  /** How it is drawn; left out, as one elongated LED. */
  readonly look: Grain<MeterStyle | undefined>;
  /** A colour of its own, rather than the lamp colour of the module. */
  readonly color: Grain<Color | undefined>;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
};

/** How many LEDs each style is made of. */
const lamps: Readonly<Record<MeterStyle, number>> = {
  full: 1,
  segmented: 8,
  circular: 9,
  // Nothing to see: only its reading, while pointed at.
  readout: 0,
};

/**
 * Binds the colour once, and draws one LED of the meter; `step` counts up from the
 * one that lights first.
 */
const lamp = (color: Grain<string>) => (step: number) =>
  html`
    <span class="led-lamp" data-color="${color}" data-tinted="true" style="--step: ${step}"></span>
  `;

/** What a meter says: printed below it. */
const printed = (text: Grain<string>) =>
  html`<output class="meter-text text-label" data-part="meter-text">${text}</output>`;

/** Or floating by it while it is pointed at, for one that is only a readout. */
const floated = (text: Grain<string>) =>
  html`<output class="value-popover text-xs" popover="manual" data-part="meter-text" ${floating}>
    ${text}
  </output>`;

/** LEDs that light one after another with the level, centred on its place. */
export const Meter = ({ level, text, state, look, color, style }: MeterProps) => {
  const tone = derived(color, (picked) => picked || 'theme');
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
        ${$each(steps).$as(lamp(tone))}
      </div>
      ${$each(derived(chosen, (name) => [name])).$as((name) =>
        (name === 'readout' ? floated : printed)(text),
      )}
    </div>
  `;
};
