import { combined, derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import './switch.component.css';

type SwitchProps = {
  readonly name: Grain<string>;
  /** How far along its throw it is, from 0 to 1. */
  readonly throwAt: Grain<number>;
  readonly onPress: () => void;
  /** Where on the panel it sits, as `left` and `top`. */
  readonly style: Grain<string>;
};

/** A lever in a slot, which a press moves on. Centred on its place. */
export const Switch = ({ name, throwAt, onPress, style }: SwitchProps) => html`
  <button
    type="button"
    class="switch"
    data-part="switch"
    data-on="${derived(throwAt, (at) => at > 0)}"
    style="${derived(combined([style, throwAt]), ([placed, at]) => `${placed}; --throw: ${at}`)}"
    ${on('click', onPress)}
  >
    <span class="sr-only">${name}</span>
    <span class="switch-lever"></span>
    <span class="switch-tip"></span>
  </button>
`;
