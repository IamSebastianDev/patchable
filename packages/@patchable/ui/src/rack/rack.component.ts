import { combined, derived, flattened, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { Cable as CablePatch, Place, Plug } from '@patchable/spec';
import { Cable } from '../cable/cable.component.js';
import { createCableShapes } from '../cable/create-cable-shapes.js';
import { createPatching } from '../cable/create-patching.js';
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
  readonly onUnplug: (input: Plug) => void;
  readonly onMove: (id: string, place: Place) => void;
  readonly onRemove: (id: string) => void;
};

/**
 * The rack: the case on a canvas, and what is set up about it beside it. It only
 * shows state and reports what the user does; it knows nothing about audio.
 */
export const Rack = (props: RackProps) => {
  const { modules, cables, size, screws, onPlug, onUnplug, onMove, onRemove } = props;
  const camera = createCamera();

  // Where the jacks are, in whichever modules the rack holds, wherever they sit.
  const jacks = derived(modules, locateJacks);
  const locate = (plug: Plug) => jacks()(plug);
  const moved = flattened(
    derived(modules, (all) => combined([modules, ...all.map(({ at }) => at)])),
  );
  const patching = createPatching({ cables, locate, onPlug, onUnplug });
  const { patched, held } = createCableShapes({
    cables,
    modules: moved,
    drag: patching.drag,
    locate,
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
              ${$each(patched).$as((path) => Cable({ path }))} ${Cable({ path: held })}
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
      ${RackSidebar(props)}
    </main>
  `;
};
