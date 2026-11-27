import { combined, derived, flattened, grain, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import { type Cable as CablePatch, type Place, type Plug } from '@patchable/spec';
import { Cable } from '../cable/cable.component.js';
import { createPatching } from '../cable/create-patching.js';
import { hang } from '../cable/hang.js';
import { lookOf } from '../cable/look-of.js';
import { picksCables } from '../cable/picks-cables.directive.js';
import { createCamera } from '../canvas/create-camera.js';
import { pannable } from '../canvas/pannable.directive.js';
import { locateJacks } from '../jack/locate-jacks.js';
import { HP } from '../layout/panel-size.js';
import type { RackModule } from '../panel/rack-module.js';
import { caseGeometry } from './case-geometry.js';
import { RackSidebar, type RackSidebarProps } from './rack-sidebar.component.js';
import { Slot } from './slot.component.js';
import '../workshop/workshop.component.css';
import './rack.component.css';

type RackProps = RackSidebarProps & {
  readonly modules: Grain<readonly RackModule[]>;
  readonly cables: Grain<readonly CablePatch[]>;
  readonly onPlug: (cable: CablePatch) => void;
  readonly onMove: (id: string, place: Place) => void;
  readonly onRemove: (id: string) => void;
};

/** What a cable is known by: its input, which takes only the one. */
const nameOf = ({ module, jack }: Plug) => `${module}.${jack}`;

/**
 * The rack: the case on a canvas, and what is set up about it beside it. It only
 * shows state and reports what the user does; it knows nothing about audio.
 */
export const Rack = (props: RackProps) => {
  const { modules, cables, size, screws, look, onPlug, onUnplug, onMove, onRemove } = props;
  const camera = createCamera();

  // Where the jacks are, in whichever modules the rack holds, wherever they sit.
  const jacks = derived(modules, locateJacks);
  const locate = (plug: Plug) => jacks()(plug);
  const moved = flattened(
    derived(modules, (all) => combined([modules, ...all.map(({ at }) => at)])),
  );
  const patching = createPatching({ cables, locate, onPlug, onUnplug });

  // The cable clicked on.
  const clicked = grain<string | undefined>(undefined);
  const picked = derived(combined([cables, clicked]), ([all, input]) =>
    all.find(({ to }) => nameOf(to) === input),
  );

  // A module's cables are let go before it, but their drawing is torn down a
  // moment later, and may be asked for once more with an end already gone.
  const there = ({ module }: Plug) => modules().some(({ id }) => id === module);

  const drawn = (cable: CablePatch) => {
    const { from, to } = cable;

    return Cable({
      path: derived(combined([moved]), () =>
        there(from) && there(to) ? hang(locate(from), locate(to)) : '',
      ),
      look: derived(look, (usual) => lookOf(cable, usual)),
      selected: derived(picked, (current) => current === cable),
      input: nameOf(to),
    });
  };

  // The cable in the hand is one more, with an empty path while there is none.
  const held = derived(patching.drag, (drag) => {
    if (!drag) return '';

    // Over a fitting jack the loose end snaps to it.
    const { anchor, over, pointer } = drag;
    return hang(locate(anchor), over ? locate(over) : pointer);
  });

  const world = derived(
    camera.view,
    ({ x, y, zoom }) => `transform: translate(${x}px, ${y}px) scale(${zoom})`,
  );
  const dimensions = derived(
    size,
    ({ hp, rows }) => `width: ${hp * HP}px; height: ${caseGeometry.height(rows)}px`,
  );
  // Two strips to a row, just above and just below its panels.
  const strips = derived(size, ({ rows }) =>
    Array.from({ length: rows }, (_, row) => [
      caseGeometry.top(row) - caseGeometry.rail,
      caseGeometry.top(row) + caseGeometry.pitch - caseGeometry.rail * 3 + 2,
    ]).flat(),
  );
  const percent = derived(camera.view, ({ zoom }) => `${Math.round(zoom * 100)}%`);

  return html`
    <main class="font-rack text-panel-ink flex h-full min-h-0 flex-col lg:flex-row">
      <div class="relative min-h-120 min-w-0 flex-1 lg:min-h-0">
        <div
          class="bg-textured absolute inset-0 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
          data-part="stage"
          ${pannable(camera)}
          ${picksCables((input) => clicked.set(input))}
        >
          <div class="absolute top-6 left-6 origin-top-left" style="${world}" data-world>
            <div class="case" style="${dimensions}" data-rail data-screws="${screws}">
              ${$each(strips).$as(
                (top) =>
                  html`<div class="case-rail h-3" style="top: ${top}px" data-part="strip"></div>`,
              )}
              ${$each(derived(modules, (all) => [...all])).$as((module) =>
                Slot({ module, patching, onMove, onRemove }),
              )}
              ${$each(derived(cables, (all) => [...all])).$as(drawn)} ${Cable({ path: held, look })}
            </div>
          </div>
        </div>
        <button
          type="button"
          class="tool absolute right-3 bottom-3"
          title="Reset the view"
          data-part="reset-view"
          ${on('click', camera.reset)}
        >
          ${percent}
        </button>
      </div>
      ${RackSidebar({ ...props, picked })}
    </main>
  `;
};
