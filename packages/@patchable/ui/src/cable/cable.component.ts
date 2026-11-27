import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { CableLook } from '@patchable/spec';
import './cable.component.css';

type CableProps = {
  readonly path: string | Grain<string>;
  readonly look: Grain<CableLook>;
  readonly selected?: Grain<boolean>;
  /** The input it is plugged into, by which it is found when clicked. */
  readonly input?: string;
};

/**
 * Each cable is a whole `<svg>`: the path has to be written inside the same
 * template to be parsed as SVG. From the bottom: an unseen band that a click is
 * tested against, the shadow, the cable itself and the surface it has.
 */
export const Cable = ({ path, look, selected, input }: CableProps) => html`
  <svg
    class="cable"
    data-material="${derived(look, ({ material }) => material)}"
    data-color="${derived(look, ({ color }) => color)}"
    data-selected="${selected ?? false}"
  >
    <path class="cable-hit" d="${path}" data-cable="${input ?? ''}"></path>
    <path class="cable-shadow" d="${path}"></path>
    <path class="cable-body" d="${path}" data-part="cable"></path>
    <path class="cable-surface" d="${path}"></path>
  </svg>
`;
