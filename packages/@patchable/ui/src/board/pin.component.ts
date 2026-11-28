import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { endRole, type EndModel } from '@patchable/editor';
import type { ModelLayout } from '../layout/layout-model.js';
import { positionStyle } from '../layout/position-style.js';
import { chipPlaces } from './chip-places.js';
import type { Wiring } from './create-wiring.js';
import { wirable } from './wirable.directive.js';
import './pin.component.css';

type PinProps = {
  readonly end: EndModel;
  /** `controlId` or `nodeId.port`, as a spec would name it now. */
  readonly name: Grain<string>;
  readonly layout: ModelLayout;
  readonly wiring: Wiring;
};

export const Pin = ({ end, name, layout, wiring }: PinProps) => {
  const { type, role } = endRole(end);

  // While a wire is in the hand, every pin shows whether it could take it.
  const state = derived(wiring.drag, (drag) => {
    if (!drag || drag.anchor === end) return 'idle';
    if (!wiring.fits(drag.anchor, end)) return 'dim';

    return drag.over === end ? 'over' : 'target';
  });

  return html`
    <button
      type="button"
      class="pin"
      data-pin="${name}"
      data-type="${type}"
      data-role="${role}"
      data-state="${state}"
      data-shared="${'node' in end && chipPlaces(end.node).ports.get(end)!.shared}"
      style="${positionStyle(layout.endAt(end))}"
      ${wirable({ wiring, end })}
    ></button>
  `;
};
