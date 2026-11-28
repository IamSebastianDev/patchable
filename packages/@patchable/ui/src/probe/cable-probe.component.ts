import { combined, derived, type Grain } from '@grainular/grains';
import { $if, html } from '@grainular/nord';
import type { ProbeReading } from '@patchable/spec';
import type { Point } from '../layout/point.js';
import { ProbeView } from './probe-view.component.js';

type CableProbeProps = {
  /** Where on screen a cable is pointed at, while one is. */
  readonly at: Grain<Point | undefined>;
  readonly reading: Grain<ProbeReading | undefined>;
};

/** The probe by the pointer as it rests on a cable, which has no tooltip to be in. */
export const CableProbe = ({ at, reading }: CableProbeProps) => {
  const hidden = derived(combined([at, reading]), ([point, seen]) => !(point && seen));
  // Kept on the screen at its right and lower edges.
  const style = derived(at, (point) =>
    point
      ? `left: min(${point.x + 14}px, 100vw - 13rem); top: min(${point.y + 14}px, 100vh - 7rem)`
      : '',
  );

  return html`
    <div class="cable-probe" data-part="cable-probe" style="${style}" hidden="${hidden}">
      ${$if(derived(at, Boolean)).$then(() => ProbeView(reading))}
    </div>
  `;
};
