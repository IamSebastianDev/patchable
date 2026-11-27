import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Ends } from '../cable/ends.js';
import { hang } from '../cable/hang.js';
import '../cable/cable.component.css';
import './back.css';

/** A plug is drawn about its own middle and moved to its end, or shrunk away. */
const plugAt = (ends: Grain<Ends | undefined>, end: keyof Ends) =>
  derived(ends, (current) =>
    current ? `translate(${current[end].x} ${current[end].y})` : 'scale(0)',
  );

/** A flat ribbon with its marked edge, and a connector at either end. */
export const Ribbon = ({ ends }: { readonly ends: Grain<Ends | undefined> }) => {
  const path = derived(ends, (current) => (current ? hang(current.a, current.b) : ''));

  return html`
    <svg class="cable">
      <path class="ribbon" d="${path}" data-part="ribbon"></path>
      <path class="ribbon-grooves" d="${path}"></path>
      <path class="ribbon-wire" d="${path}"></path>
      <path class="ribbon-stripe" d="${path}" transform="translate(-4.5 0)"></path>
      <g transform="${plugAt(ends, 'a')}">
        <rect class="ribbon-plug" x="-13" y="-6" width="26" height="12" rx="1.5"></rect>
      </g>
      <g transform="${plugAt(ends, 'b')}">
        <rect class="ribbon-plug" x="-13" y="-6" width="26" height="12" rx="1.5"></rect>
      </g>
    </svg>
  `;
};
