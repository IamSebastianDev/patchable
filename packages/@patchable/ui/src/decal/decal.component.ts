import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Color } from '@patchable/spec';

type DecalProps = {
  readonly path: string | Grain<string>;
  /** Where it sits, how big and how far turned. */
  readonly style: string | Grain<string>;
  /** A colour of its own, rather than the module's second ink. */
  readonly color: Grain<Color | undefined>;
};

/**
 * Printed behind everything else on the panel, and not there to the pointer. A
 * colour of its own is worn as `data-color`, whose panel tone then fills it.
 */
export const Decal = ({ path, style, color }: DecalProps) => html`
  <svg
    class="fill-art data-[tinted=true]:fill-panel pointer-events-none absolute -z-10 -translate-x-1/2 -translate-y-1/2 overflow-visible"
    viewBox="-50 -50 100 100"
    preserveAspectRatio="none"
    style="${style}"
    data-color="${derived(color, (chosen) => chosen || 'art')}"
    data-tinted="${derived(color, (chosen) => Boolean(chosen))}"
    data-part="decal"
  >
    <path fill-rule="evenodd" d="${path}"></path>
  </svg>
`;
