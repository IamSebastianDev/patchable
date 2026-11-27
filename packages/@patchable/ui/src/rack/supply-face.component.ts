import { combined, derived } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { PowerState } from './power-state.js';
import './supply-face.component.css';

type SupplyFaceProps = PowerState & {
  /** How many mA this supply gives. */
  readonly capacity: number;
};

/** What a supply has on its panel besides: a load meter and the switch. */
export const SupplyFace = ({ capacity, powered, tripped, load, onPower }: SupplyFaceProps) => {
  const state = derived(combined([load, tripped]), ([drawn, cut]) => {
    if (cut) return 'tripped';
    return drawn > capacity ? 'over' : 'ok';
  });
  const level = derived(load, (drawn) => `height: ${Math.min(100, (drawn / capacity) * 100)}%`);

  return html`
    <div class="supply" data-part="supply" data-state="${state}">
      <div class="supply-meter"><span style="${level}"></span></div>
      <output class="text-label" data-part="load">${load} / ${capacity} mA</output>
      <span class="supply-trip text-label">tripped</span>
      <button
        type="button"
        class="power"
        data-powered="${powered}"
        data-part="power"
        ${on('click', onPower)}
      >
        Power
      </button>
    </div>
  `;
};
