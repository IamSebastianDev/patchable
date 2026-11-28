import { combined, derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { type Place, needsPower, supplyIn, type SupplyPower, type Wiring } from '@patchable/spec';
import { X } from 'lucide';
import type { Patching } from '../cable/create-patching.js';
import { HP } from '../layout/panel-size.js';
import { Panel } from '../panel/panel.component.js';
import type { RackModule } from '../panel/rack-module.js';
import { Icon } from '../shared/icon.component.js';
import { carried } from './carried.directive.js';
import { caseGeometry } from './case-geometry.js';
import { powerOf } from './power-state.js';

type SlotProps = {
  readonly module: RackModule;
  readonly patching: Patching;
  /** How each supply stands, by its id. */
  readonly power: Grain<Readonly<Record<string, SupplyPower>>>;
  readonly wired: Grain<Wiring>;
  readonly onPower: (supply: string) => void;
  /** Whether it is the one picked out in the list. */
  readonly focused: Grain<boolean>;
  readonly onMove: (id: string, place: Place) => void;
  readonly onRemove: (id: string) => void;
};

/** A module in its place in the case, with the way to take it out. */
export const Slot = (props: SlotProps) => {
  const { module, patching, power, wired, onPower, focused, onMove, onRemove } = props;
  const { id, spec, at } = module;
  /** The supply that feeds it, which a supply is to itself. */
  const feeder = derived(wired, (all) =>
    supplyIn(spec) ? id : Object.keys(all).find((supply) => all[supply]!.includes(id)),
  );
  // How badly it browns out, with the supply it is fed by.
  const strain = derived(combined([power, wired]), () => power()[feeder() ?? '']?.brownout ?? 0);
  const powered = derived(
    combined([power, wired]),
    () => power()[feeder() ?? '']?.powered ?? false,
  );
  const style = derived(
    combined([at, strain]),
    ([{ row, x }, sag]) => `left: ${x * HP}px; top: ${caseGeometry.top(row)}px; --strain: ${sag}`,
  );

  return html`
    <div
      class="group absolute cursor-grab touch-none active:cursor-grabbing"
      data-slot="${id}"
      data-focused="${focused}"
      data-brownout="${derived(strain, (sag) => sag > 0)}"
      data-powered="${powered}"
      data-unplugged="${derived(feeder, (supply) => supply === undefined && needsPower(spec))}"
      style="${style}"
      ${carried({ at, onMove: (place) => onMove(id, place) })}
    >
      ${Panel({ module, patching, power: powerOf({ supply: id, power, onPower }) })}
      <span class="slot-unplugged">no power</span>
      <button
        type="button"
        class="slot-remove"
        title="Take ${spec.name} out"
        data-part="take-out"
        ${on('click', () => onRemove(id))}
      >
        ${Icon({ src: X, size: 16 })}
      </button>
    </div>
  `;
};
