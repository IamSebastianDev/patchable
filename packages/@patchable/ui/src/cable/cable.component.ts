import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { CableLook } from '@patchable/spec';
import type { Ends } from './ends.js';
import { hang } from './hang.js';
import './cable.component.css';

type CableProps = {
  /** Where it is plugged in, or nowhere while there is no cable. */
  readonly ends: Grain<Ends | undefined>;
  readonly look: Grain<CableLook>;
  readonly selected?: Grain<boolean>;
  /** The input it is plugged into, by which it is found when clicked. */
  readonly input?: string;
};

/** A plug is drawn about its own middle and moved to its jack, or shrunk away. */
const plugAt = (ends: Grain<Ends | undefined>, end: keyof Ends) =>
  derived(ends, (current) =>
    current ? `translate(${current[end].x} ${current[end].y})` : 'scale(0)',
  );

/**
 * Each cable is a whole `<svg>`: everything in it has to be written inside the
 * same template to be parsed as SVG, which is why the two plugs are spelled out.
 *
 * The cable is one curve drawn several times, each narrower and lighter than the
 * last and all centred, which reads as something round at any angle.
 */
export const Cable = ({ ends, look, selected, input }: CableProps) => {
  const path = derived(ends, (current) => (current ? hang(current.a, current.b) : ''));

  return html`
    <svg
      class="cable"
      data-material="${derived(look, ({ material }) => material)}"
      data-color="${derived(look, ({ color }) => color)}"
      data-selected="${selected ?? false}"
    >
      <path class="cable-hit" d="${path}" data-cable="${input ?? ''}"></path>
      <path class="cable-shadow" d="${path}"></path>
      <path class="cable-edge" d="${path}"></path>
      <path class="cable-body" d="${path}" data-part="cable"></path>
      <path class="cable-light" d="${path}"></path>
      <path class="cable-glint" d="${path}"></path>
      <path class="cable-weave" d="${path}"></path>
      <path class="cable-weave-light" d="${path}"></path>
      <g transform="${plugAt(ends, 'a')}" data-part="plug">
        <rect class="plug-boot" x="-4.5" y="2" width="9" height="13" rx="3.5"></rect>
        <circle class="plug-collar" r="8.5"></circle>
        <circle class="plug-cap" r="5.5"></circle>
        <circle class="plug-glint" cx="-1.8" cy="-1.8" r="1.6"></circle>
      </g>
      <g transform="${plugAt(ends, 'b')}" data-part="plug">
        <rect class="plug-boot" x="-4.5" y="2" width="9" height="13" rx="3.5"></rect>
        <circle class="plug-collar" r="8.5"></circle>
        <circle class="plug-cap" r="5.5"></circle>
        <circle class="plug-glint" cx="-1.8" cy="-1.8" r="1.6"></circle>
      </g>
    </svg>
  `;
};
