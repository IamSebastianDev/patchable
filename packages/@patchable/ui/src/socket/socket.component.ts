import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Color, SocketType } from '@patchable/spec';
import './socket.css';

type SocketProps = {
  readonly type: Grain<SocketType>;
  /** Where it sits and how far turned. */
  readonly style: Grain<string>;
  /** What its insulator is moulded in, for the type that shows one. */
  readonly color: Grain<Color | undefined>;
};

/**
 * A socket that is only fitted for show, centred on its place. Every type is
 * drawn from the same three layers: what is behind, the body, and what is in it.
 */
export const Socket = ({ type, style, color }: SocketProps) => html`
  <span
    class="socket"
    data-part="socket"
    data-socket="${type}"
    data-color="${derived(color, (chosen) => chosen || 'theme')}"
    data-tinted="${derived(color, (chosen) => Boolean(chosen))}"
    style="${style}"
  >
    <span class="socket-back"></span>
    <span class="socket-body"></span>
    <span class="socket-core"></span>
  </span>
`;
