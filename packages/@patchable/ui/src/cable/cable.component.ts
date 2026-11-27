import type { Grain } from '@grainular/grains';
import { html } from '@grainular/nord';

/**
 * Each cable is a whole `<svg>`: the path has to be written inside the same
 * template to be parsed as SVG.
 */
export const Cable = ({ path }: { readonly path: string | Grain<string> }) => html`
  <svg class="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden="true">
    <path
      class="stroke-cable fill-none stroke-6 opacity-90 [stroke-linecap:round]"
      d="${path}"
      data-part="cable"
    ></path>
  </svg>
`;
