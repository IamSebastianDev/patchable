import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { type Place, needsPower, supplyIn } from '@patchable/spec';
import { X } from 'lucide';
import type { Patching } from '../cable/create-patching.js';
import { HP } from '../layout/panel-size.js';
import { Panel } from '../panel/panel.component.js';
import type { RackModule } from '../panel/rack-module.js';
import { Icon } from '../shared/icon.component.js';
import { carried } from './carried.directive.js';
import { caseGeometry } from './case-geometry.js';
import type { PowerState } from './power-state.js';

type SlotProps = {
  readonly module: RackModule;
  readonly patching: Patching;
  /** Whether it has power. */
  readonly plugged: Grain<boolean>;
  readonly power: PowerState;
  /** Whether it is the one picked out in the list. */
  readonly focused: Grain<boolean>;
  readonly onMove: (id: string, place: Place) => void;
  readonly onRemove: (id: string) => void;
};

/** A module in its place in the case, with the way to take it out. */
export const Slot = (props: SlotProps) => {
  const { module, patching, plugged, power, focused, onMove, onRemove } = props;
  const { id, spec, at } = module;
  const style = derived(at, ({ row, x }) => `left: ${x * HP}px; top: ${caseGeometry.top(row)}px`);

  return html`
    <div
      class="group absolute cursor-grab touch-none active:cursor-grabbing"
      data-slot="${id}"
      data-focused="${focused}"
      data-unplugged="${derived(plugged, (has) => !has && !supplyIn(spec) && needsPower(spec))}"
      style="${style}"
      ${carried({ at, onMove: (place) => onMove(id, place) })}
    >
      ${Panel({ module, patching, power })}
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
