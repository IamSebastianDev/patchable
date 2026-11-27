import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Plug } from '../cable/cable.js';
import type { Patching } from '../cable/create-patching.js';
import { isSamePlug } from '../cable/is-same-plug.js';
import { patchable } from './patchable.directive.js';
import './jack.component.css';

type JackProps = {
  readonly label: string;
  readonly dir: 'in' | 'out';
  readonly plug: Plug;
  readonly patching: Patching;
  readonly x: number;
  readonly y: number;
};

/** The given point is the centre of the socket. */
export const Jack = ({ label, dir, plug, patching, x, y }: JackProps) => {
  // While a cable is in the hand, every jack shows whether it could take it.
  const state = derived(patching.drag, (drag) => {
    if (!drag || isSamePlug(drag.anchor, plug)) return 'idle';
    if (!patching.fits(drag.anchor, plug)) return 'dim';

    return drag.over && isSamePlug(drag.over, plug) ? 'over' : 'target';
  });

  return html`
    <button
      type="button"
      class="group data-[state=dim]:opacity-35 focus-visible:outline-accent absolute grid size-[34px] -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none place-items-center rounded-full border-0 bg-transparent p-0 focus-visible:outline-2"
      aria-label="${label} ${dir === 'in' ? 'input' : 'output'}"
      data-module="${plug.module}"
      data-jack="${plug.jack}"
      data-dir="${dir}"
      data-state="${state}"
      style="left: ${x}px; top: ${y}px"
      ${patchable({ patching, plug })}
    >
      <span
        class="group-data-[dir=out]:bg-plate group-data-[dir=out]:text-plate-ink pointer-events-none absolute bottom-[33px] rounded-sm px-1 py-px text-[9px] uppercase"
        data-part="jack-label"
      >
        ${label}
      </span>
      <span
        class="jack-socket group-data-[state=over]:ring-accent group-data-[state=over]:ring-4 group-data-[state=target]:ring-accent group-data-[state=target]:ring-2"
      ></span>
    </button>
  `;
};
