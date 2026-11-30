import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import './rocker.component.css';

type RockerProps = {
  readonly name: Grain<string>;
  /** How far along its throw it is, from 0 to 1. */
  readonly throwAt: Grain<number>;
  readonly onPress: () => void;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
};

/**
 * A mains rocker marked O above and I below, which a press tips over. The half
 * with the I is pushed in while it is on. Centred on its place.
 */
export const Rocker = ({ name, throwAt, onPress, style }: RockerProps) => html`
  <button
    type="button"
    class="rocker"
    data-part="rocker"
    data-on="${derived(throwAt, (at) => at > 0)}"
    style="${style}"
    ${on('click', onPress)}
  >
    <span class="sr-only">${name}</span>
    <span class="rocker-key">
      <span class="rocker-o"></span>
      <span class="rocker-i"></span>
    </span>
  </button>
`;
