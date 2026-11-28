import type { Grain } from '@grainular/grains';
import { html, type Fragment } from '@grainular/nord';
import './jack.component.css';

type JackProps = {
  readonly dir: 'in' | 'out';
  /** Which jack of which module this is, for whoever drops a cable on it. */
  readonly module: string;
  readonly jack: string | Grain<string>;
  readonly style: string | Grain<string>;
  /** `idle`, or whether it could take the cable in the hand. */
  readonly state: string | Grain<string>;
  /** Whether a cable is in it. */
  readonly patched: Grain<boolean>;
  /** What it says when pointed at. */
  readonly title?: string | Grain<string>;
  /** What the jack does when pressed. */
  readonly behaviour: Fragment;
};

/** The given point is the centre of the socket. */
export const Jack = (props: JackProps) => {
  const { dir, module, jack, style, state, patched, title = '', behaviour } = props;

  return html`
    <button
      type="button"
      class="jack"
      data-module="${module}"
      data-jack="${jack}"
      data-dir="${dir}"
      data-state="${state}"
      data-patched="${patched}"
      title="${title}"
      style="${style}"
      ${behaviour}
    >
      <span class="jack-socket"></span>
    </button>
  `;
};
