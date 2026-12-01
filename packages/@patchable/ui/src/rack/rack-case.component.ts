import { html } from '@grainular/nord';
import { CableProbe } from '../probe/cable-probe.component.js';
import { CaseFrame } from './case-frame.component.js';
import { createCaseFront } from './create-case-front.js';
import type { PlayedRack } from './played-rack.js';

export type RackCaseProps = {
  readonly rack: PlayedRack;
};

/**
 * Just the rack, to put in a page: its case, to patch, play and power, at its own
 * size. Nothing is added, moved or saved from it; `Rack` is the one for that.
 */
export const RackCase = ({ rack }: RackCaseProps) => {
  const { size, screws, caseStyle, reading } = rack;
  const { front, follows, probing } = createCaseFront({ rack });

  return html`
    <div class="font-rack text-panel-ink relative isolate min-w-0" data-rack-case>
      <div class="bg-textured flex overflow-x-auto p-3" data-part="stage" ${follows}>
        <div class="rack relative mx-auto flex flex-none" data-case="${caseStyle}">
          ${CaseFrame({ size, screws, caseStyle, children: front() })}
        </div>
      </div>
      ${CableProbe({ at: probing.cable, reading })}
    </div>
  `;
};
