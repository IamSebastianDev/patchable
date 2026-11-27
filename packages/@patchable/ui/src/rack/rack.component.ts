import { html, on } from '@grainular/nord';
import type { Subscribable } from '@grainular/nord';
import { Cable } from '../cable/cable.component.js';
import { placeCables } from '../cable/place-cables.js';
import { Panel } from '../panel/panel.component.js';
import type { RackModule } from '../panel/rack-module.js';
import './rack.component.css';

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
  <main class="rack">
    <button type="button" class="rack-power" aria-pressed="${powered}" ${on('click', onPower)}>
      Power
    </button>
    <div class="rack-rail">
      ${modules.map(Panel)} ${placeCables({ modules, cables }).map((path) => Cable({ path }))}
    </div>
  </main>
`;
