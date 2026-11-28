import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { TracesView } from '@patchable/spec';
import { SCREEN, traceLines } from './trace-lines.js';
import './traces-view.component.css';

const channel = (view: Grain<TracesView>, name: 'a' | 'b') =>
  derived(view, (seen) => {
    const samples = seen[name];

    return samples ? traceLines({ samples, points: seen.points, filled: seen.filled }) : '';
  });

/** A line from top to bottom at each place marked. */
const marks = (view: Grain<TracesView>) =>
  derived(view, ({ marks: at = [] }) =>
    at.map((share) => `M${(share * SCREEN.width).toFixed(1)} 0V${SCREEN.height}`).join(''),
  );

/** Two traces over a faint grid, filling the display. */
export const TracesDrawing = (view: Grain<TracesView>) => html`
  <svg
    class="traces"
    viewBox="0 0 ${SCREEN.width} ${SCREEN.height}"
    preserveAspectRatio="none"
    data-part="traces"
  >
    <path class="traces-grid" d="M0 50H256M64 0V100M128 0V100M192 0V100M0 25H256M0 75H256"></path>
    <path class="traces-b" d="${channel(view, 'b')}" data-trace="b"></path>
    <path class="traces-a" d="${channel(view, 'a')}" data-trace="a"></path>
    <path class="traces-marks" d="${marks(view)}" data-trace="marks"></path>
  </svg>
`;
