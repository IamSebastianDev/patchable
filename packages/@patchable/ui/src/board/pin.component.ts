import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { endRole, type EndModel } from '@patchable/editor';
import type { ModelLayout } from '../layout/layout-model.js';
import { positionStyle } from '../layout/position-style.js';
import type { Wiring } from './create-wiring.js';
import { wirable } from './wirable.directive.js';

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
      class="border-board data-[state=dim]:opacity-25 data-[state=over]:ring-accent data-[state=target]:ring-accent focus-visible:outline-accent bg-pin absolute size-3.5 -translate-x-1/2 -translate-y-1/2 cursor-crosshair touch-none rounded-full border-2 p-0 focus-visible:outline-2 data-[state=over]:ring-4 data-[state=target]:ring-2"
      data-pin="${name}"
      data-type="${type}"
      data-role="${role}"
      data-state="${state}"
      style="${positionStyle(layout.endAt(end))}"
      ${wirable({ wiring, end })}
    ></button>
  `;
};
