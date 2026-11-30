import { derived, grain, type Grain } from '@grainular/grains';
import { html, type Fragment } from '@grainular/nord';
import type { JackStyle } from '@patchable/spec';
import { floating } from '../shared/floating.directive.js';
import './jack.component.css';

type JackProps = {
  readonly name: Grain<string>;
  readonly dir: 'in' | 'out';
  /** Which jack of which module this is, for whoever drops a cable on it. */
  readonly module: string;
  readonly jack: string | Grain<string>;
  readonly style: string | Grain<string>;
  /** `idle`, or whether it could take the cable in the hand. */
  readonly state: string | Grain<string>;
  /** Whether a cable is in it. */
  readonly patched: Grain<boolean>;
  /** What floats by it while pointed at; nothing does while this is empty. */
  readonly tip?: string | Grain<string>;
  /** What a probe hears here, shown in the tip while it is on this jack. */
  readonly probe?: Fragment | undefined;
  /** What the jack does when pressed. */
  readonly behaviour: Fragment;
  /** The nut it is screwed down with. */
  readonly look?: Grain<JackStyle | undefined> | undefined;
};

const plain = grain<JackStyle | undefined>(undefined);

/** The given point is the centre of the socket. */
export const Jack = (props: JackProps) => {
  const {
    dir,
    name,
    module,
    jack,
    style,
    state,
    patched,
    tip = '',
    probe,
    behaviour,
    look = plain,
  } = props;

  return html`
    <button
      type="button"
      class="jack"
      data-module="${module}"
      data-jack="${jack}"
      data-dir="${dir}"
      data-state="${state}"
      data-patched="${patched}"
      data-style="${derived(look, (chosen) => chosen || 'hex')}"
      style="${style}"
      ${behaviour}
    >
      <span class="sr-only">${name} ${dir === 'in' ? 'input' : 'output'}</span>
      <span class="jack-socket"></span>
      <span class="jack-tip" popover="manual" data-part="jack-tip" data-axis="inline" ${floating}>
        <span class="jack-tip-text">${tip}</span>
        ${probe ?? ''}
      </span>
    </button>
  `;
};
