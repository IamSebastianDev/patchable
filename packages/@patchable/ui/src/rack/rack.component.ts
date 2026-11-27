import { html, on } from '@grainular/nord';
import type { Subscribable } from '@grainular/nord';
import { Cable } from '../cable/cable.component.js';
import { placeCables } from '../cable/place-cables.js';
import { Panel } from '../panel/panel.component.js';
import type { RackModule } from '../panel/rack-module.js';

type RackProps = {
  readonly modules: readonly RackModule[];
  readonly cables: Parameters<typeof placeCables>[0]['cables'];
  readonly powered: Subscribable<boolean>;
  readonly onPower: () => void;
};

/**
 * The rack as seen from the front. It only shows state and reports what the user
 * does; it knows nothing about audio.
 */
export const Rack = ({ modules, cables, powered, onPower }: RackProps) => html`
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
    <div class="bg-rail relative flex">
      ${modules.map(Panel)} ${placeCables({ modules, cables }).map((path) => Cable({ path }))}
    </div>
  </main>
`;
