import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Guides as Lines } from './snap.js';

/** The lines the dragged thing has snapped to, across the whole drawing. */
export const Guides = ({ guides }: { readonly guides: Grain<Lines> }) => {
  const line = (axis: 'x' | 'y', side: 'left' | 'top') =>
    derived(guides, (current) => {
      const at = current[axis];
      return at === undefined ? 'display: none' : `${side}: ${at}px`;
    });

  return html`
    <div
      class="bg-guide pointer-events-none absolute inset-y-0 w-px"
      style="${line('x', 'left')}"
      data-guide="x"
    ></div>
    <div
      class="bg-guide pointer-events-none absolute inset-x-0 h-px"
      style="${line('y', 'top')}"
      data-guide="y"
    ></div>
  `;
};
