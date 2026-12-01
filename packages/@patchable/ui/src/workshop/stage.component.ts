import { derived, grain } from '@grainular/grains';
import { $each, createDirective, html, on } from '@grainular/nord';
import type { ModuleModel } from '@patchable/editor';
import type { ModuleSpec } from '@patchable/spec';
import { FlipButton } from '../shared/flip-button.component.js';
import { Panel } from '../panel/panel.component.js';
import { benchPatching } from './bench/bench-patching.js';
import { BenchRail } from './bench/bench-rail.component.js';
import { idlePower } from './bench/idle-power.js';
import { RunButton } from './bench/run-button.component.js';
import type { WorkshopProps } from './workshop-props.js';
import { Board } from '../board/board.component.js';
import { createCamera } from '../canvas/create-camera.js';
import { pannable } from '../canvas/pannable.directive.js';
import { hand } from '../canvas/hand.directive.js';
import { marquee } from './marquee.directive.js';
import { Marquee, type Box } from './marquee.component.js';
import { layoutModel, type ModelLayout } from '../layout/layout-model.js';
import type { Point } from '../layout/point.js';
import { deselects } from './deselects.directive.js';
import { droppable } from './droppable.directive.js';
import { ShortcutLegend } from '../shared/shortcut-legend.component.js';
import { workshopShortcutList } from './workshop-shortcut-list.js';
import { GridTools } from './grid/grid-tools.component.js';
import { Front } from './front/front.component.js';
import { FirmwareDrawer } from './firmware/firmware-drawer.component.js';
import { nudge } from './nudge.js';
import { stageMenu } from './menu/stage-menu.js';

/** Without a bench nothing has to be found. */
const unheld = createDirective(() => undefined);

/** A module apart from its code, which may change while it runs. */
const shapeOf = ({ nodes, ...rest }: ModuleSpec) =>
  JSON.stringify({ ...rest, nodes: nodes.map(({ code: _code, ...node }) => node) });

const arrows: Readonly<Record<string, Point>> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

const takeFocus = ({ currentTarget }: Event) => {
  if (currentTarget instanceof HTMLElement) currentTarget.focus({ preventScroll: true });
};

/**
 * Where the module is worked on, from the front or from behind. Both faces stay
 * drawn and follow the model; flipping only changes which one shows. Only another
 * module is drawn anew.
 */
export const Stage = ({ editor, bench }: Pick<WorkshopProps, 'editor' | 'bench'>) => {
  const { side, removeSelected } = editor;
  const camera = createCamera();
  /** The rectangle being drawn to choose with, while one is. */
  const drawn = grain<Box | undefined>(undefined);
  const menu = stageMenu({ editor, bench });
  const patched = bench && benchPatching(bench, camera.view);

  // A change to the module is for editing, which ends its run, unless only code
  // changed, which is handed to it; another module has nothing to do with how
  // the last was patched.
  const stopsOnChange = createDirective(() => {
    if (!bench) return () => undefined;

    let shape = shapeOf(editor.spec());
    const edited = editor.spec.subscribe((spec) => {
      const next = shapeOf(spec);
      if (next === shape) return bench.rewrite(spec);

      shape = next;
      bench.stop();
    });
    const swapped = editor.model.subscribe(() => {
      bench.stop();
      bench.clear();
    });

    return () => {
      edited();
      swapped();
      bench.stop();
    };
  });

  // The layout in use, for the keyboard.
  let layout: ModelLayout | undefined;

  const ran = bench?.module ?? grain(undefined);

  const drawing = (model: ModuleModel) => {
    const placed = layoutModel(model);
    layout = placed;
    // Both faces are placed by the width of the panel alone, so the panel stays
    // put on a flip, and the board grows to its right.
    const anchor = derived(placed.width, (width) => `margin-left: -${width / 2}px`);

    return html`
      <div class="relative w-max" style="${anchor}">
        <div class="absolute top-0 right-full mr-3">${FlipButton({ onFlip: editor.flip })}</div>
        <div
          class="absolute top-11 right-full mr-3 grid w-9 justify-center justify-items-center gap-2"
        >
          ${GridTools(editor)} ${bench ? RunButton({ editor, bench }) : ''}
        </div>
        <div hidden="${derived(side, (facing) => facing !== 'front')}">
          ${$each(derived(ran, (found) => [found])).$as((found) =>
            found && patched
              ? Panel({ module: found, patching: patched.patching, power: idlePower })
              : Front({ editor, model, layout: placed }),
          )}
        </div>
        <div
          hidden="${derived(side, (facing) => facing !== 'back')}"
          inert="${derived(ran, (found) => found !== undefined)}"
        >
          ${Board({ editor, model, layout: placed })}
        </div>
      </div>
    `;
  };

  const press = (event: KeyboardEvent) => {
    const by = arrows[event.key];
    const deletes = event.key === 'Delete' || event.key === 'Backspace';
    // A field has its own use for these keys.
    if (event.target instanceof HTMLInputElement) return;
    // A focused pin has its own use for Delete.
    const onPin = event.target instanceof HTMLElement && 'pin' in event.target.dataset;
    if (onPin || (!by && !deletes)) return;

    event.preventDefault();
    if (!by) return removeSelected();

    const step = event.shiftKey ? 10 : 1;
    nudge({ editor, layout: layout!, by: { x: by.x * step, y: by.y * step } });
  };

  const world = derived(
    camera.view,
    ({ x, y, zoom }) => `transform: translate(${x}px, ${y}px) scale(${zoom})`,
  );
  // The texture moves and grows with the drawing, so it reads as one surface.
  const texture = derived(
    camera.view,
    ({ x, y, zoom }) =>
      `background-position: ${x}px ${y}px; background-size: ${20 * zoom}px ${20 * zoom}px`,
  );
  const percent = derived(camera.view, ({ zoom }) => `${Math.round(zoom * 100)}%`);

  return html`
    <div
      class="relative flex min-h-0 min-w-0 flex-1 overflow-hidden"
      data-rail
      ${patched?.holds ?? unheld}
    >
      ${bench && patched ? BenchRail({ editor, bench, patching: patched.patching }) : ''}
      <div class="flex min-w-0 flex-1 flex-col" ${stopsOnChange}>
        <div class="relative min-h-0 flex-1">
          <div
            class="bg-textured data-[hand=true]:cursor-grab data-[hand=true]:active:cursor-grabbing data-[hand=true]:**:cursor-[inherit]! absolute inset-0 touch-none overflow-hidden outline-none select-none"
            style="${texture}"
            tabindex="0"
            data-part="stage"
            ${pannable(camera, { drags: false })}
            ${hand(camera)}
            ${marquee({ editor, drawn })}
            ${droppable(editor)}
            ${deselects(editor)}
            ${on('pointerdown', takeFocus)}
            ${on('keydown', press)}
            ${on('contextmenu', menu.ask)}
          >
            <div class="absolute top-12 left-1/3 origin-top-left" style="${world}" data-world>
              ${$each(derived(editor.model, (model) => [model])).$as(drawing)}
            </div>
          </div>
          ${Marquee({ drawn })} ${ShortcutLegend({ shortcuts: workshopShortcutList })}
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
        ${FirmwareDrawer({ editor, bench })}
      </div>
      ${patched ? patched.Cables() : ''} ${menu.Menu()}
    </div>
  `;
};
