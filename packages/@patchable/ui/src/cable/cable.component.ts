import { html } from '@grainular/nord';
import './cable.component.css';

/**
 * Each cable is a whole `<svg>`: the path has to be written inside the same
 * template to be parsed as SVG.
 */
export const Cable = ({ path }: { readonly path: string }) => html`
  <svg class="cable" aria-hidden="true">
    <path d="${path}"></path>
  </svg>
`;
