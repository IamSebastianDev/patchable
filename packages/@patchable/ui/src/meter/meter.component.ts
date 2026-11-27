import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { MeterReading } from './meter-reading.js';
import './meter.component.css';

type MeterProps = MeterReading & {
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
};

/** A column that fills with its level, centred on its place. */
export const Meter = ({ level, text, state, style }: MeterProps) => html`
  <div class="meter" data-part="meter" data-state="${state}" style="${style}">
    <div class="meter-column">
      <span style="${derived(level, (full) => `height: ${Math.min(1, full) * 100}%`)}"></span>
    </div>
    <output class="meter-text text-label" data-part="meter-text">${text}</output>
  </div>
`;
