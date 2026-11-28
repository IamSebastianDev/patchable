import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { BarsView } from '@patchable/spec';
import { barPaths } from './bar-paths.js';
import { SCREEN } from './trace-lines.js';
import './bars-view.component.css';

/** Levels side by side, standing on the foot of the display. */
export const BarsDrawing = (view: Grain<BarsView>) => html`
  <svg
    class="bars"
    viewBox="0 0 ${SCREEN.width} ${SCREEN.height}"
    preserveAspectRatio="none"
    data-part="bars"
  >
    <path d="${derived(view, ({ values }) => barPaths(values))}"></path>
  </svg>
`;
