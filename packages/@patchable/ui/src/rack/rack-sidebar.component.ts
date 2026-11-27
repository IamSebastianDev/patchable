import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import {
  supplies,
  type Cable,
  type CaseSize,
  type Color,
  type Plug,
  type ScrewHead,
  type Supply,
  type SupplySize,
} from '@patchable/spec';
import { Plus } from 'lucide';
import { openDialog } from '../dialog/open-dialog.js';
import { Icon } from '../shared/icon.component.js';
import { Collapsible } from '../sidebar/collapsible.component.js';
import { addModuleDialog } from './add-module.dialog.js';
import { CableSettings } from './cable-settings.component.js';
import { CaseSizeFields } from './case-size.component.js';
import type { ModuleChoice } from './module-choice.js';
import { PatchBar } from './patch-bar.component.js';
import type { PatchFiles } from './patch-files.js';
import { ScrewPicker } from './screw-picker.component.js';
import '../sidebar/sidebar.component.css';
import './rack.component.css';

export type RackSidebarProps = {
  readonly supply: Grain<Supply | undefined>;
  readonly onSupply: (size: SupplySize) => void;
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
};

/** What is set up about a rack, and the rail with what is done to it. */
const sizes: readonly SupplySize[] = ['small', 'medium', 'large'];

export const RackSidebar = (
  props: RackSidebarProps & { readonly picked: Grain<Cable | undefined> },
) => {
  const { supply, screws, size, choices, files, onSupply, onAdd, onScrews, onResize } = props;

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
        ${Collapsible({
          title: 'Case',
          children: html`<div class="grid gap-3">
            ${CaseSizeFields({ size, onResize })}
            ${ScrewPicker({ value: screws, onPick: onScrews })}
          </div>`,
        })}
        ${Collapsible({
          title: 'Power',
          children: html`<div class="grid grid-cols-3 gap-1">
            ${sizes.map(
              (name) => html`
                <button
                  type="button"
                  class="tool data-[selected=true]:outline-accent data-[selected=true]:outline-2"
                  title="${supplies[name].capacity} mA, ${supplies[name].headers} headers"
                  data-supply="${name}"
                  data-selected="${derived(supply, (unit) => unit?.size === name)}"
                  ${on('click', () => onSupply(name))}
                >
                  ${name}
                </button>
              `,
            )}
          </div>`,
        })}
        ${Collapsible({ title: 'Cables', children: CableSettings(props) })}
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
