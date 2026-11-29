import { html } from '@grainular/nord';
import type { CaseStyle, ScrewHead } from '@patchable/spec';
import type { Grain } from '@grainular/grains';
import { CableProbe } from '../probe/cable-probe.component.js';
import { CaseFrame } from './case-frame.component.js';
import { type CaseFrontProps, createCaseFront } from './create-case-front.js';

export type RackCaseProps = CaseFrontProps & {
  readonly screws: Grain<ScrewHead>;
  readonly caseStyle: Grain<CaseStyle>;
};

/**
 * Just the rack, to put in a page: its case, to patch, play and power, at its own
 * size. Nothing is added, moved or saved from it; `Rack` is the one for that.
 */
export const RackCase = (props: RackCaseProps) => {
  const { size, screws, caseStyle, reading } = props;
  const { front, follows, probing } = createCaseFront(props);

  return html`
    <div class="font-rack text-panel-ink relative min-w-0" data-rack-case>
      <div class="bg-textured flex overflow-x-auto p-3" data-part="stage" ${follows}>
        <div class="rack relative mx-auto flex flex-none" data-case="${caseStyle}">
          ${CaseFrame({ size, screws, caseStyle, children: front() })}
        </div>
      </div>
      ${CableProbe({ at: probing.cable, reading })}
    </div>
  `;
};
