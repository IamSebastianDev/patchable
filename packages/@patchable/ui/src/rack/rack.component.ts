import type { Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { Cable as CablePatch, Plug, ScrewHead } from '@patchable/spec';
import { Cable } from '../cable/cable.component.js';
import { createCableShapes } from '../cable/create-cable-shapes.js';
import { createPatching } from '../cable/create-patching.js';
import { locateJacks } from '../jack/locate-jacks.js';
import { Panel } from '../panel/panel.component.js';
import type { RackModule } from '../panel/rack-module.js';
import { ScrewPicker } from './screw-picker.component.js';

type RackProps = {
  readonly modules: readonly RackModule[];
  readonly cables: Grain<readonly CablePatch[]>;
  readonly powered: Grain<boolean>;
  readonly screws: Grain<ScrewHead>;
  readonly onPower: () => void;
  readonly onPlug: (cable: CablePatch) => void;
  readonly onUnplug: (input: Plug) => void;
  readonly onScrews: (head: ScrewHead) => void;
};

/**
 * The rack as seen from the front. It only shows state and reports what the user
 * does; it knows nothing about audio.
 */
export const Rack = (props: RackProps) => {
  const { modules, cables, powered, screws, onPower, onPlug, onUnplug, onScrews } = props;

  const locate = locateJacks(modules);
  const patching = createPatching({ cables, locate, onPlug, onUnplug });
  const { patched, held } = createCableShapes({ cables, drag: patching.drag, locate });

  return html`
    <main class="font-rack text-panel-ink grid justify-items-start gap-4 p-6">
      <div class="flex items-center gap-4">
        <button
          type="button"
          class="border-button-edge bg-button data-[powered=true]:border-accent data-[powered=true]:text-accent min-h-10 cursor-pointer rounded-lg border px-4 tracking-widest uppercase"
          data-powered="${powered}"
          data-part="power"
          ${on('click', onPower)}
        >
          Power
        </button>
        ${ScrewPicker({ value: screws, onPick: onScrews })}
      </div>
      <!-- The cables are positioned against the rail, so it must hug its panels. -->
      <div class="bg-rail relative flex select-none" data-rail data-screws="${screws}">
        ${modules.map((module) => Panel({ module, patching }))}
        ${$each(patched).$as((path) => Cable({ path }))} ${Cable({ path: held })}
      </div>
    </main>
  `;
};
