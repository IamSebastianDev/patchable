import { derived, type Grain } from '@grainular/grains';
import { $each, html, type ComponentFragment } from '@grainular/nord';
import type { CaseSize, CaseStyle, ScrewHead } from '@patchable/spec';
import { HP } from '../layout/panel-size.js';
import { caseGeometry } from './case-geometry.js';
import './rack.component.css';
import './case-styles.css';
import './brownout.css';

type CaseFrameProps = {
  readonly size: Grain<CaseSize>;
  readonly screws: Grain<ScrewHead>;
  readonly caseStyle: Grain<CaseStyle>;
  /** Which side is looked at, where the case can be turned over. */
  readonly side?: Grain<string> | string;
  readonly children: ComponentFragment;
};

/** The case itself, with its rails, around whatever is mounted in it. */
export const CaseFrame = ({ size, screws, caseStyle, side = '', children }: CaseFrameProps) => {
  const dimensions = derived(
    size,
    (current) => `width: ${current.hp * HP}px; height: ${caseGeometry(current).height}px`,
  );
  // Two rails to a row, which the panels are screwed onto.
  const strips = derived(size, (current) =>
    Array.from({ length: current.rows }, (_, row) => caseGeometry(current).rails(row)).flat(),
  );

  return html`
    <div
      class="case"
      style="${dimensions}"
      data-rail
      data-side="${side}"
      data-screws="${screws}"
      data-case="${caseStyle}"
    >
      ${$each(strips).$as(
        (top) => html`<div class="case-rail h-3" style="top: ${top}px" data-part="strip"></div>`,
      )}
      ${children}
    </div>
  `;
};
