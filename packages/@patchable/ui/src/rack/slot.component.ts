import { combined, derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import {
  type CaseSize,
  type Place,
  needsPower,
  supplyIn,
  type SupplyPower,
  type Wiring,
} from '@patchable/spec';
import type { Patching } from '../cable/create-patching.js';
import { HP } from '../layout/panel-size.js';
import { Panel } from '../panel/panel.component.js';
import type { RackModule } from '../panel/rack-module.js';
import { carried } from './carried.directive.js';
import { caseGeometry } from './case-geometry.js';
import { powerOf } from './power-state.js';
import type { ProbeShown } from '../probe/probe-shown.js';
import { noDirective } from '../shared/no-directive.js';

type SlotProps = {
  readonly module: RackModule;
  readonly patching: Patching;
  readonly probe: ProbeShown;
  /** How each supply stands, by its id. */
  readonly power: Grain<Readonly<Record<string, SupplyPower>>>;
  readonly wired: Grain<Wiring>;
  readonly onPower: (supply: string) => void;
  /** Whether it is the one picked out in the list. */
  readonly focused: Grain<boolean>;
  readonly onMove?: ((id: string, place: Place) => void) | undefined;
  /** The case it sits in. */
  readonly size: Grain<CaseSize>;
  /** Whether another module is being pointed at, which this one gives way to. */
  readonly dimmed: Grain<boolean>;
};

/** A module in its place in the case. */
export const Slot = (props: SlotProps) => {
  const { module, patching, power, wired, onPower, focused, onMove, dimmed, size, probe } = props;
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
    combined([at, strain, size]),
    ([{ row, x }, sag, current]) =>
      `left: ${x * HP}px; top: ${caseGeometry(current).top(row)}px; --strain: ${sag}`,
  );

  return html`
    <div
      class="absolute ${onMove ? 'cursor-grab touch-none active:cursor-grabbing' : ''}"
      data-slot="${id}"
      data-focused="${focused}"
      data-dimmed="${dimmed}"
      data-brownout="${derived(strain, (sag) => sag > 0)}"
      data-powered="${powered}"
      data-unplugged="${derived(feeder, (supply) => supply === undefined && needsPower(spec))}"
      style="${style}"
      ${onMove ? carried({ at, size, onMove: (place) => onMove(id, place) }) : noDirective()}
    >
      ${Panel({ module, patching, probe, power: powerOf({ supply: id, power, onPower }) })}
      <span class="slot-unplugged">no power</span>
    </div>
  `;
};
