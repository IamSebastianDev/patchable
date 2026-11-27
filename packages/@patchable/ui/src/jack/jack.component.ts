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
    class="jack"
    data-module="${module}"
    data-jack="${jack}"
    data-dir="${dir}"
    data-state="${state}"
    style="${style}"
    ${behaviour}
  >
    <span class="jack-label" data-part="jack-label"> ${label} </span>
    <span class="jack-socket"></span>
  </button>
`;
