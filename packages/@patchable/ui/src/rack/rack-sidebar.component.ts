import { derived, type Grain, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Cable } from '@patchable/spec';
import { Braces, FolderOpen, Layers, PencilRuler, Plus, Save, SaveAll } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import { Collapsible } from '../sidebar/collapsible.component.js';
import { HistoryButtons } from '../sidebar/history-buttons.component.js';
import { sectionPicking } from '../sidebar/section-picking.js';
import { sidebarFolded } from '../sidebar/sidebar-folded.js';
import { CableSettings } from './cable-settings.component.js';
import { CaseSizeFields } from './case-size.component.js';
import type { EditedRack } from './edited-rack.js';
import { ModuleList, type ModuleListProps } from './module-list.component.js';
import { patchActions } from './patch-actions.js';
import { PatchBar } from './patch-bar.component.js';
import { PowerSettings } from './power-settings.component.js';
import type { PatchFiles } from './patch-files.js';
import { CaseStylePicker } from './case-style-picker.component.js';
import { ScrewPicker } from './screw-picker.component.js';
import '../sidebar/sidebar.component.css';
import './rack.component.css';

type RackSidebarProps = Omit<ModuleListProps, 'rack'> & {
  readonly rack: EditedRack;
  readonly files: PatchFiles;
  /** The cable picked out. */
  readonly picked: Grain<Cable | undefined>;
  /** Which of its sections is shown. */
  readonly shown: WritableGrain<SidebarSection>;
};

/** What the sidebar holds, in the order of its rail. */
const sections = [
  { name: 'setup', title: 'Setup', icon: PencilRuler },
  { name: 'modules', title: 'Modules', icon: Layers },
  { name: 'patch', title: 'Patch', icon: Braces },
] as const;

export type SidebarSection = (typeof sections)[number]['name'];

/** What the rail has chosen to show of a rack, and what is done to it. */
export const RackSidebar = (props: RackSidebarProps) => {
  const { rack, files, picked, shown } = props;
  const { size, screws, caseStyle, resize, setScrews, setCaseStyle } = rack;
  const { pick, lit } = sectionPicking(shown);
  const unless = (name: SidebarSection) => derived(shown, (current) => current !== name);
  const { startNew, save, saveAs, open, mayReplace } = patchActions(files);
  const actions = [
    { part: 'new-patch', title: 'New patch', icon: Plus, run: startNew },
    { part: 'save-patch', title: 'Save patch', icon: Save, run: save },
    { part: 'save-patch-as', title: 'Save patch as', icon: SaveAll, run: saveAs },
    { part: 'open-patch', title: 'Open a patch', icon: FolderOpen, run: open },
  ];

  return html`
    <aside
      class="rack-sidebar bg-surface border-line flex max-h-1/2 min-h-0 w-full border-t lg:max-h-none lg:w-80 lg:border-t-0 lg:border-l"
      data-part="aside"
      data-folded="${sidebarFolded}"
      data-chrome
    >
      <div class="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <div data-panel="modules" hidden="${unless('modules')}">
          ${Collapsible({ title: 'Modules', children: ModuleList(props) })}
        </div>
        <div data-panel="setup" hidden="${unless('setup')}">
          ${Collapsible({
            title: 'Case',
            children: html`<div class="grid gap-3">
              ${CaseSizeFields({ size, onResize: resize })}
              ${CaseStylePicker({ value: caseStyle, onPick: setCaseStyle })}
              ${ScrewPicker({ value: screws, onPick: setScrews })}
            </div>`,
          })}
          ${Collapsible({ title: 'Cables', children: CableSettings({ rack, picked }) })}
          ${Collapsible({ title: 'Power', children: PowerSettings({ rack }) })}
        </div>
        <div data-panel="patch" hidden="${unless('patch')}">
          ${Collapsible({ title: 'Patch', children: PatchBar({ ...files, mayReplace }) })}
        </div>
      </div>
      <nav class="border-line flex flex-col gap-1 overflow-y-auto border-l p-1.5">
        ${actions.map(
          ({ part, title, icon, run }) => html`
            <button
              type="button"
              class="rail-button"
              title="${title}"
              data-part="${part}"
              data-unsaved="${derived(files.unsaved, (changed) => changed && part === 'save-patch')}"
              ${on('click', () => void run())}
            >
              ${Icon({ src: icon })}
            </button>
          `,
        )}
        ${HistoryButtons({ editor: rack })}
        <hr class="border-line m-0 mb-1 border-0 border-t" />
        ${sections.map(
          ({ name, title, icon }) => html`
            <button
              type="button"
              class="rail-button"
              title="${title}"
              data-section="${name}"
              data-shown="${lit(name)}"
              ${on('click', () => pick(name))}
            >
              ${Icon({ src: icon })}
            </button>
          `,
        )}
      </nav>
    </aside>
  `;
};
