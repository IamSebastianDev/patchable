import { derived, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { Cable as CablePatch, Plug } from '../cable/cable.js';
import { Cable } from '../cable/cable.component.js';
import { cablePath } from '../cable/cable-path.js';
import { createPatching } from '../cable/create-patching.js';
import { jackDirection } from '../cable/jack-direction.js';
import { placeCables } from '../cable/place-cables.js';
import { jackPoints } from '../layout/jack-points.js';
import { Panel } from '../panel/panel.component.js';
import type { RackModule } from '../panel/rack-module.js';

type RackProps = {
  readonly modules: readonly RackModule[];
  readonly cables: Grain<readonly CablePatch[]>;
  readonly powered: Grain<boolean>;
  readonly onPower: () => void;
  readonly onPlug: (cable: CablePatch) => void;
  readonly onUnplug: (input: Plug) => void;
};

/**
 * The rack as seen from the front. It only shows state and reports what the user
 * does; it knows nothing about audio.
 */
export const Rack = ({ modules, cables, powered, onPower, onPlug, onUnplug }: RackProps) => {
  const directionOf = jackDirection(modules);
  const patching = createPatching({ cables, directionOf, onPlug, onUnplug });

  const shapes = derived(cables, placeCables(modules));

  // The cable in the hand is one more path, empty while there is none.
  const pointOf = jackPoints(modules);
  const held = derived(patching.drag, (drag) => {
    if (!drag) return '';

    const { anchor, over, pointer } = drag;
    return cablePath(pointOf(anchor), over ? pointOf(over) : pointer);
  });

  return html`
    <main class="font-rack text-panel-ink grid justify-items-start gap-4 p-6">
      <button
        type="button"
        class="border-button-edge bg-button aria-pressed:border-accent aria-pressed:text-accent min-h-10 cursor-pointer rounded-lg border px-4 tracking-[0.14em] uppercase"
        aria-pressed="${powered}"
        data-part="power"
        ${on('click', onPower)}
      >
        Power
      </button>
      <!-- The cables are positioned against the rail, so it must hug its panels. -->
      <div class="bg-rail relative flex" data-rail>
        ${modules.map((module) => Panel({ module, patching }))}
        <!-- A path is the identity of a cable's drawing: a moved cable is redrawn. -->
        ${$each(shapes)
          .$withKey((path) => path)
          .$as((path) => Cable({ path }))}
        ${Cable({ path: held })}
      </div>
    </main>
  `;
};
