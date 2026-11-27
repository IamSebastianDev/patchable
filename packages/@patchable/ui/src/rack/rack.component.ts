import { derived, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { Cable as CablePatch, Plug, ScrewHead } from '@patchable/spec';
import { Plus } from 'lucide';
import { Cable } from '../cable/cable.component.js';
import { createCableShapes } from '../cable/create-cable-shapes.js';
import { createPatching } from '../cable/create-patching.js';
import { locateJacks } from '../jack/locate-jacks.js';
import type { RackModule } from '../panel/rack-module.js';
import { openDialog } from '../dialog/open-dialog.js';
import { Icon } from '../shared/icon.component.js';
import { remember } from '../shared/remember.js';
import { addModuleDialog } from './add-module.dialog.js';
import type { ModuleChoice } from './module-choice.js';
import { PatchBar } from './patch-bar.component.js';
import type { PatchFiles } from './patch-files.js';
import { ScrewPicker } from './screw-picker.component.js';
import { Slot } from './slot.component.js';

type RackProps = {
  readonly modules: Grain<readonly RackModule[]>;
  /** What can be added to the rack. */
  readonly choices: Grain<readonly ModuleChoice[]>;
  readonly onAdd: (choice: ModuleChoice) => void;
  readonly onRemove: (id: string) => void;
  readonly cables: Grain<readonly CablePatch[]>;
  readonly powered: Grain<boolean>;
  readonly screws: Grain<ScrewHead>;
  readonly onPower: () => void;
  readonly onPlug: (cable: CablePatch) => void;
  readonly onUnplug: (input: Plug) => void;
  readonly onScrews: (head: ScrewHead) => void;
  readonly files: PatchFiles;
};

/**
 * The rack as seen from the front. It only shows state and reports what the user
 * does; it knows nothing about audio.
 */
export const Rack = (props: RackProps) => {
  const { modules, cables, powered, screws, onPower, onPlug, onUnplug, onScrews } = props;
  const { choices, onAdd, onRemove, files } = props;

  // Where the jacks are, worked out again only when the modules are others.
  const located = remember(modules, locateJacks);
  const locate = (plug: Plug) => located()(plug);
  const patching = createPatching({ cables, locate, onPlug, onUnplug });
  const { patched, held } = createCableShapes({ cables, modules, drag: patching.drag, locate });

  const addModule = async () => {
    const chosen = await openDialog(addModuleDialog, {
      caption: 'Add a module',
      props: { choices },
    });
    if (chosen) onAdd(chosen);
  };

  return html`
    <main class="font-rack text-panel-ink grid justify-items-start gap-4 p-6">
      <div class="flex flex-wrap items-center gap-4">
        <button
          type="button"
          class="border-button-edge bg-button data-[powered=true]:border-accent data-[powered=true]:text-accent min-h-10 cursor-pointer rounded-lg border px-4 tracking-widest uppercase"
          data-powered="${powered}"
          data-part="power"
          ${on('click', onPower)}
        >
          Power
        </button>
        <button
          type="button"
          class="border-button-edge bg-button grid size-10 cursor-pointer place-items-center rounded-lg border p-0"
          title="Add a module"
          data-part="add-module"
          ${on('click', () => void addModule())}
        >
          ${Icon({ src: Plus })}
        </button>
        ${ScrewPicker({ value: screws, onPick: onScrews })} ${PatchBar(files)}
      </div>
      <!-- The cables are positioned against the rail, so it must hug its panels. -->
      <!-- Room above the rail for the way to take a module out. -->
      <div
        class="bg-rail relative mt-4 flex min-h-95 min-w-90 select-none"
        data-rail
        data-screws="${screws}"
      >
        ${$each(derived(modules, (all) => [...all])).$as((module) =>
          Slot({ module, patching, onRemove }),
        )}
        ${$each(patched).$as((path) => Cable({ path }))} ${Cable({ path: held })}
      </div>
    </main>
  `;
};
