import { combined, derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { supplies, type Place, type SupplySize } from '@patchable/spec';
import { X } from 'lucide';
import { HP, PANEL_HEIGHT } from '../layout/panel-size.js';
import { Icon } from '../shared/icon.component.js';
import { carried } from './carried.directive.js';
import { caseGeometry } from './case-geometry.js';
import './supply.component.css';

type SupplyProps = {
  readonly size: SupplySize;
  readonly at: Grain<Place>;
  readonly powered: Grain<boolean>;
  readonly tripped: Grain<boolean>;
  /** What is being drawn from it, in mA. */
  readonly load: Grain<number>;
  readonly onPower: () => void;
  readonly onMove: (place: Place) => void;
  readonly onRemove: () => void;
};

const corners = ['top-1 left-1', 'top-1 right-1', 'bottom-1 left-1', 'bottom-1 right-1'];

/** The power supply: the switch of the rack, and how much is asked of it. */
export const PowerSupply = (props: SupplyProps) => {
  const { size, at, powered, tripped, load, onPower, onMove, onRemove } = props;
  const { capacity, hp } = supplies[size];

  const style = derived(at, ({ row, x }) => `left: ${x * HP}px; top: ${caseGeometry.top(row)}px`);
  const state = derived(combined([load, tripped]), ([drawn, cut]) => {
    if (cut) return 'tripped';
    return drawn > capacity ? 'over' : 'ok';
  });
  const level = derived(load, (drawn) => `height: ${Math.min(100, (drawn / capacity) * 100)}%`);

  return html`
    <div
      class="group absolute cursor-grab touch-none active:cursor-grabbing"
      data-slot="supply"
      style="${style}"
      ${carried({ at: () => at(), onMove })}
    >
      <section
        class="supply bg-panel text-panel-ink ring-panel-edge relative ring-1 ring-inset"
        data-color="graphite"
        data-finish="machined"
        data-part="supply"
        data-state="${state}"
        style="width: ${hp * HP}px; height: ${PANEL_HEIGHT}px"
      >
        ${corners.map(
          (corner) =>
            html`<span class="absolute h-2 w-3 rounded-full ${corner}" data-part="hole"></span>`,
        )}
        <h2 class="pt-3.5 text-center text-title font-bold tracking-widest">PSU</h2>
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
      </section>
      <button
        type="button"
        class="slot-remove"
        title="Take the power supply out"
        data-part="remove-supply"
        ${on('click', onRemove)}
      >
        ${Icon({ src: X, size: 16 })}
      </button>
    </div>
  `;
};
