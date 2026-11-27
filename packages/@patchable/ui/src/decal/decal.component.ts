import type { Grain } from '@grainular/grains';
import { html } from '@grainular/nord';

type DecalProps = {
  readonly path: string | Grain<string>;
  /** Where it sits, how big and how far turned. */
  readonly style: string | Grain<string>;
};

/** Printed behind everything else on the panel, and not there to the pointer. */
export const Decal = ({ path, style }: DecalProps) => html`
  <svg
    class="fill-art pointer-events-none absolute -z-10 -translate-x-1/2 -translate-y-1/2 overflow-visible"
    viewBox="-50 -50 100 100"
    style="${style}"
    data-part="decal"
  >
    <path fill-rule="evenodd" d="${path}"></path>
  </svg>
`;
