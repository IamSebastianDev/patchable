import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ProbeReading, TracesView } from '@patchable/spec';
import { TracesDrawing } from '../display/views/traces-view.component.js';
import { probeText } from './probe-text.js';
import './probe.css';

const blank: TracesView = { kind: 'traces', points: 1, filled: 0, a: undefined, b: undefined };

/** A small screen of what a probed jack carries, gone while there is nothing to hear. */
export const ProbeView = (reading: Grain<ProbeReading | undefined>) => {
  const trace = derived(reading, (seen) => seen?.trace ?? blank);
  const text = derived(reading, (seen) => (seen ? probeText(seen) : ''));

  return html`
    <span class="probe" data-part="probe" hidden="${derived(reading, (seen) => !seen)}">
      <span class="probe-screen">${TracesDrawing(trace)}</span>
      <span data-part="probe-text">${text}</span>
    </span>
  `;
};
