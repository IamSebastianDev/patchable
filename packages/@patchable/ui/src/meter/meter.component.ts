import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { MeterStyle } from '@patchable/spec';
import type { MeterReading } from './meter-reading.js';
import './meter.component.css';

type MeterProps = MeterReading & {
  /** How it is drawn; left out, as a full column. */
  readonly look: Grain<MeterStyle | undefined>;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
};

/** A gauge that fills with its level, centred on its place. */
export const Meter = ({ level, text, state, look, style }: MeterProps) => html`
  <div
    class="meter"
    data-part="meter"
    data-state="${state}"
    data-look="${derived(look, (chosen) => chosen || 'full')}"
    style="${style}"
  >
    <div class="meter-gauge" style="${derived(level, (full) => `--level: ${Math.min(1, full)}`)}">
      <span class="meter-track"></span>
      <span class="meter-light"><span class="meter-fill"></span></span>
    </div>
    <output class="meter-text text-label" data-part="meter-text">${text}</output>
  </div>
`;
