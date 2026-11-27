import { html } from '@grainular/nord';
import type { Carrying } from '../shared/create-carrying.js';

/** The lines the dragged thing has snapped to, across the whole drawing. */
export const Guides = ({ carrying }: { readonly carrying: Carrying }) => {
  const line = (axis: 'x' | 'y', side: 'left' | 'top') =>
    carrying.follow(() => {
      const at = carrying.guides()[axis];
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
