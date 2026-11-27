import { combined, derived, flattened, grain, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import { type Cable as CablePatch, type Place, type Plug, type SupplySize } from '@patchable/spec';
import { Cable } from '../cable/cable.component.js';
import { createPatching } from '../cable/create-patching.js';
import { picksCables } from '../cable/picks-cables.directive.js';
import { createCamera } from '../canvas/create-camera.js';
import { pannable } from '../canvas/pannable.directive.js';
import { locateJacks } from '../jack/locate-jacks.js';
import { HP } from '../layout/panel-size.js';
import type { RackModule } from '../panel/rack-module.js';
import { caseGeometry } from './case-geometry.js';
import { RackSidebar, type RackSidebarProps } from './rack-sidebar.component.js';
import { Slot } from './slot.component.js';
import { PowerSupply } from './supply.component.js';
import '../workshop/workshop.component.css';
import './rack.component.css';

type RackProps = RackSidebarProps & {
  readonly modules: Grain<readonly RackModule[]>;
  readonly cables: Grain<readonly CablePatch[]>;
  readonly onPlug: (cable: CablePatch) => void;
  readonly onMove: (id: string, place: Place) => void;
  readonly onRemove: (id: string) => void;
  readonly powered: Grain<boolean>;
  readonly tripped: Grain<boolean>;
  /** The modules plugged into the supply. */
  readonly wired: Grain<readonly string[]>;
  readonly load: Grain<number>;
  readonly onPower: () => void;
  readonly onMoveSupply: (place: Place) => void;
  readonly onRemoveSupply: () => void;
};

/** What a cable is known by: its input, which takes only the one. */
const nameOf = ({ module, jack }: Plug) => `${module}.${jack}`;

/**
 * The rack: the case on a canvas, and what is set up about it beside it. It only
 * shows state and reports what the user does; it knows nothing about audio.
 */
export const Rack = (props: RackProps) => {
  const { modules, cables, size, screws, cableColor, onPlug, onUnplug, onMove, onRemove } = props;
  const camera = createCamera();
  const { supply, powered, tripped, wired, load, onPower, onMoveSupply, onRemoveSupply } = props;

  // Drawn anew only for a supply of another size.
  const unit = derived(supply, (fitted) => (fitted ? [fitted.size] : []));
  const supplyAt = derived(supply, (fitted) => fitted?.at ?? { row: 0, x: 0 });
  const unitOf = (fitted: SupplySize) =>
    PowerSupply({
      size: fitted,
      at: supplyAt,
      powered,
      tripped,
      load,
      onPower,
      onMove: onMoveSupply,
      onRemove: onRemoveSupply,
    });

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
      ends: derived(combined([moved]), () =>
        there(from) && there(to) ? { a: locate(from), b: locate(to) } : undefined,
      ),
      color: derived(cableColor, (usual) => cable.color ?? usual),
      selected: derived(picked, (current) => current === cable),
      input: nameOf(to),
    });
  };

  // The cable in the hand is one more, which is nowhere while there is none.
  const held = derived(patching.drag, (drag) => {
    if (!drag) return undefined;

    // Over a fitting jack the loose end snaps to it.
    const { anchor, over, pointer } = drag;
    return { a: locate(anchor), b: over ? locate(over) : pointer };
  });

  const world = derived(
    camera.view,
    ({ x, y, zoom }) => `transform: translate(${x}px, ${y}px) scale(${zoom})`,
  );
  const dimensions = derived(
    size,
    ({ hp, rows }) => `width: ${hp * HP}px; height: ${caseGeometry.height(rows)}px`,
  );
  // Two rails to a row, which the panels are screwed onto.
  const strips = derived(size, ({ rows }) =>
    Array.from({ length: rows }, (_, row) => caseGeometry.rails(row)).flat(),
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
              ${$each(unit).$as(unitOf)}
              ${$each(derived(modules, (all) => [...all])).$as((module) =>
                Slot({
                  module,
                  patching,
                  plugged: derived(wired, (ids) => ids.includes(module.id)),
                  onMove,
                  onRemove,
                }),
              )}
              ${$each(derived(cables, (all) => [...all])).$as(drawn)}
              ${Cable({ ends: held, color: cableColor })}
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
