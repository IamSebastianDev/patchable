import type { Grain } from '@grainular/grains';
import { html, type Fragment } from '@grainular/nord';
import './jack.component.css';

type JackProps = {
  readonly label: string | Grain<string>;
  readonly dir: 'in' | 'out';
  /** Which jack of which module this is, for whoever drops a cable on it. */
  readonly module: string;
  readonly jack: string | Grain<string>;
  readonly style: string | Grain<string>;
  /** `idle`, or whether it could take the cable in the hand. */
  readonly state: string | Grain<string>;
  /** What the jack does when pressed. */
  readonly behaviour: Fragment;
};

/** The given point is the centre of the socket. */
export const Jack = ({ label, dir, module, jack, style, state, behaviour }: JackProps) => html`
  <button
    type="button"
    class="group data-[state=dim]:opacity-35 focus-visible:outline-accent absolute grid size-8.5 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none place-items-center rounded-full border-0 bg-transparent p-0 focus-visible:outline-2"
    data-module="${module}"
    data-jack="${jack}"
    data-dir="${dir}"
    data-state="${state}"
    style="${style}"
    ${behaviour}
  >
    <span
      class="group-data-[dir=out]:bg-plate group-data-[dir=out]:text-plate-ink pointer-events-none absolute bottom-8.25 rounded-sm px-1 py-px text-label uppercase"
      data-part="jack-label"
    >
      ${label}
    </span>
    <span
      class="jack-socket group-data-[state=over]:ring-accent group-data-[state=over]:ring-4 group-data-[state=target]:ring-accent group-data-[state=target]:ring-2"
    ></span>
  </button>
`;
