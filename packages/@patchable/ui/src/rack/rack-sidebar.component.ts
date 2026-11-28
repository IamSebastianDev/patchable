import { derived, type Grain, type WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Cable, CaseSize, Color, Plug, ScrewHead } from '@patchable/spec';
import { Files, Layers, PencilRuler, Plus } from 'lucide';
import { openDialog } from '../dialog/open-dialog.js';
import { Icon } from '../shared/icon.component.js';
import { Collapsible } from '../sidebar/collapsible.component.js';
import { addModuleDialog } from './add-module.dialog.js';
import { CableSettings } from './cable-settings.component.js';
import { CaseSizeFields } from './case-size.component.js';
import type { ModuleChoice } from './module-choice.js';
import { ModuleList, type ModuleListProps } from './module-list.component.js';
import { PatchBar } from './patch-bar.component.js';
import { PowerSettings } from './power-settings.component.js';
import type { PatchFiles } from './patch-files.js';
import { ScrewPicker } from './screw-picker.component.js';
import '../sidebar/sidebar.component.css';
import './rack.component.css';

export type RackSidebarProps = {
  readonly screws: Grain<ScrewHead>;
  readonly size: Grain<CaseSize>;
  /** What can be added to the rack. */
  readonly choices: Grain<readonly ModuleChoice[]>;
  readonly files: PatchFiles;
  readonly onAdd: (choice: ModuleChoice) => void;
  readonly onScrews: (head: ScrewHead) => void;
  readonly onResize: (size: CaseSize) => void;
  readonly cableColor: Grain<Color>;
  readonly onCableColor: (color: Color) => void;
  readonly onRecolor: (cable: Cable, color: Color) => void;
  readonly onUnplug: (input: Plug) => void;
  /** Whether modules are plugged into the supply as they come. */
  readonly autowire: Grain<boolean>;
  readonly onAutowire: (on: boolean) => void;
};

/** What the sidebar holds, in the order of its rail. */
const sections = [
  { name: 'modules', title: 'Modules', icon: Layers },
  { name: 'setup', title: 'Setup', icon: PencilRuler },
  { name: 'patch', title: 'Patch', icon: Files },
] as const;

export type SidebarSection = (typeof sections)[number]['name'];

/** What the rail has chosen to show of a rack, and what is done to it. */
export const RackSidebar = (
  props: RackSidebarProps &
    ModuleListProps & {
      readonly picked: Grain<Cable | undefined>;
      /** Which of its sections is shown. */
      readonly shown: WritableGrain<SidebarSection>;
    },
) => {
  const { screws, size, choices, files, onAdd, onScrews, onResize, shown } = props;
  const unless = (name: SidebarSection) => derived(shown, (current) => current !== name);

  const addModule = async () => {
    const chosen = await openDialog(addModuleDialog, {
      caption: 'Add a module',
      props: { choices },
    });
    if (chosen) onAdd(chosen);
  };

  return html`
    <aside
      class="bg-surface border-line flex min-h-0 w-full border-t lg:w-80 lg:border-t-0 lg:border-l"
      data-part="aside"
    >
      <div class="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <div data-panel="modules" hidden="${unless('modules')}">
          ${Collapsible({ title: 'Modules', children: ModuleList(props) })}
        </div>
        <div data-panel="setup" hidden="${unless('setup')}">
          ${Collapsible({
            title: 'Case',
            children: html`<div class="grid gap-3">
              ${CaseSizeFields({ size, onResize })}
              ${ScrewPicker({ value: screws, onPick: onScrews })}
            </div>`,
          })}
          ${Collapsible({ title: 'Cables', children: CableSettings(props) })}
          ${Collapsible({ title: 'Power', children: PowerSettings(props) })}
        </div>
        <div data-panel="patch" hidden="${unless('patch')}">
          ${Collapsible({ title: 'Patch', children: PatchBar(files) })}
        </div>
      </div>
      <nav class="border-line flex flex-col gap-1 border-l p-1.5">
        <button
          type="button"
          class="rail-button"
          title="Add a module"
          data-part="add-module"
          ${on('click', () => void addModule())}
        >
          ${Icon({ src: Plus })}
        </button>
        <hr class="border-line m-0 mb-1 border-0 border-t" />
        ${sections.map(
          ({ name, title, icon }) => html`
            <button
              type="button"
              class="rail-button"
              title="${title}"
              data-section="${name}"
              data-shown="${derived(shown, (current) => current === name)}"
              ${on('click', () => shown.set(name))}
            >
              ${Icon({ src: icon })}
            </button>
          `,
        )}
      </nav>
    </aside>
  `;
};
