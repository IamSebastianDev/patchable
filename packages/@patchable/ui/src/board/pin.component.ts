import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Carrying } from '../shared/create-carrying.js';
import { ownerOf } from './owner-of.js';
import type { Wiring } from './create-wiring.js';
import type { Pin as PinPlace } from './layout-board.js';
import { wirable } from './wirable.directive.js';

type PinProps = {
  readonly pin: PinPlace;
  readonly wiring: Wiring;
  readonly carrying: Carrying;
};

export const Pin = ({ pin, wiring, carrying }: PinProps) => {
  const { name, type, role } = pin;
  const position = carrying.follow(() => {
    const { x, y } = carrying.shift(ownerOf(name), pin);
    return `left: ${x}px; top: ${y}px`;
  });

  // While a wire is in the hand, every pin shows whether it could take it.
  const state = derived(wiring.drag, (drag) => {
    if (!drag || drag.anchor.name === name) return 'idle';
    if (!wiring.fits(drag.anchor, pin)) return 'dim';

    return drag.over?.name === name ? 'over' : 'target';
  });

  return html`
    <button
      type="button"
      class="border-board data-[state=dim]:opacity-25 data-[state=over]:ring-accent data-[state=target]:ring-accent focus-visible:outline-accent bg-pin absolute size-3.5 -translate-x-1/2 -translate-y-1/2 cursor-crosshair touch-none rounded-full border-2 p-0 focus-visible:outline-2 data-[state=over]:ring-4 data-[state=target]:ring-2"
      data-pin="${name}"
      data-type="${type}"
      data-role="${role}"
      data-state="${state}"
      style="${position}"
      ${wirable({ wiring, name })}
    ></button>
  `;
};
