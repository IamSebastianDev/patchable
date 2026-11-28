import type { Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { SocketType } from '@patchable/spec';
import './socket.css';

type SocketProps = {
  readonly type: Grain<SocketType>;
  /** Where it sits and how far turned. */
  readonly style: Grain<string>;
};

/**
 * A socket that is only fitted for show, centred on its place. Every type is
 * drawn from the same three layers: what is behind, the body, and what is in it.
 */
export const Socket = ({ type, style }: SocketProps) => html`
  <span class="socket" data-part="socket" data-socket="${type}" style="${style}">
    <span class="socket-back"></span>
    <span class="socket-body"></span>
    <span class="socket-core"></span>
  </span>
`;
