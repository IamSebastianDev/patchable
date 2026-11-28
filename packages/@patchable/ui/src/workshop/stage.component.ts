import { derived } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { Editor, ModuleModel } from '@patchable/editor';
import { Board } from '../board/board.component.js';
import { createCamera } from '../canvas/create-camera.js';
import { pannable } from '../canvas/pannable.directive.js';
import { layoutModel, type ModelLayout } from '../layout/layout-model.js';
import type { Point } from '../layout/point.js';
import { deselects } from './deselects.directive.js';
import { droppable } from './droppable.directive.js';
import { ShortcutLegend } from '../shared/shortcut-legend.component.js';
import { workshopShortcutList } from './workshop-shortcut-list.js';
import { FlipButton } from './flip-button.component.js';
import { GridTools } from './grid/grid-tools.component.js';
import { Front } from './front/front.component.js';
import { nudge } from './nudge.js';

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
export const Stage = ({ editor }: { readonly editor: Editor }) => {
  const { side, removeSelected } = editor;
  const camera = createCamera();

  // The layout in use, for the keyboard.
  let layout: ModelLayout | undefined;

  const drawing = (model: ModuleModel) => {
    layout = layoutModel(model);
    // Both faces are placed by the width of the panel alone, so the panel stays
    // put on a flip, and the board grows to its right.
    const anchor = derived(layout.width, (width) => `margin-left: -${width / 2}px`);

    return html`
      <div class="relative w-max" style="${anchor}">
        ${FlipButton({ editor })} ${GridTools(editor)}
        <div hidden="${derived(side, (facing) => facing !== 'front')}">
          ${Front({ editor, model, layout })}
        </div>
        <div hidden="${derived(side, (facing) => facing !== 'back')}">
          ${Board({ editor, model, layout })}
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
    <div class="relative min-h-120 min-w-0 flex-1 lg:min-h-0">
      <div
        class="bg-textured absolute inset-0 cursor-grab touch-none overflow-hidden outline-none select-none active:cursor-grabbing"
        style="${texture}"
        tabindex="0"
        data-part="stage"
        ${pannable(camera)}
        ${droppable(editor)}
        ${deselects(editor)}
        ${on('pointerdown', takeFocus)}
        ${on('keydown', press)}
      >
        <div class="absolute top-12 left-1/3 origin-top-left" style="${world}" data-world>
          ${$each(derived(editor.model, (model) => [model])).$as(drawing)}
        </div>
      </div>
      ${ShortcutLegend({ shortcuts: workshopShortcutList })}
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
  `;
};
