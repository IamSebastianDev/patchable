import type { Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Cable, CaseSize, Color, Plug, ScrewHead } from '@patchable/spec';
import { Plus } from 'lucide';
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

/** What is set up about a rack, and the rail with what is done to it. */
export const RackSidebar = (
  props: RackSidebarProps & ModuleListProps & { readonly picked: Grain<Cable | undefined> },
) => {
  const { screws, size, choices, files, onAdd, onScrews, onResize } = props;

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
        ${Collapsible({ title: 'Patch', children: PatchBar(files) })}
        ${Collapsible({ title: 'Modules', children: ModuleList(props) })}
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
      </nav>
    </aside>
  `;
};
