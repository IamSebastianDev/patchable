import { combined, derived } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { Board } from '../board/board.component.js';
import { createCamera } from '../canvas/create-camera.js';
import { pannable } from '../canvas/pannable.directive.js';
import { panelWidth } from '../layout/panel-size.js';
import type { Point } from '../layout/point.js';
import { Design } from './design.component.js';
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
 * Where the module is worked on, from the front or from behind. While the sound
 * is being tested the handles step aside, so that knobs can be turned. It holds
 * the keyboard focus, because what is inside it is redrawn on every change.
 */
export const Stage = ({ editor }: { readonly editor: Editor }) => {
  const { bench, side, selection, removeSelected } = editor;

  // A one item list of what to draw: a new item is a new drawing.
  const drawing = derived(combined([bench.shown, side]), ([shown, facing]) => [
    { ...shown, facing },
  ]);

  const faces = {
    front: ({ spec, values }: ReturnType<typeof bench.shown>) =>
      Design({ editor, module: { id: 'draft', spec, values } }),
    back: ({ spec }: ReturnType<typeof bench.shown>) => Board({ editor, spec }),
  };

  const press = (event: KeyboardEvent) => {
    const by = arrows[event.key];
    const deletes = event.key === 'Delete' || event.key === 'Backspace';
    // While testing, the front's arrow keys belong to its knobs.
    const testing = bench.powered() && side() === 'front';
    // A focused pin has its own use for Delete.
    const onPin = event.target instanceof HTMLElement && 'pin' in event.target.dataset;
    if (testing || onPin || (!by && !deletes)) return;

    event.preventDefault();
    const current = selection();
    if (!by) return removeSelected();

    const step = event.shiftKey ? 10 : 1;
    if (current) nudge({ editor, selection: current, by: { x: by.x * step, y: by.y * step } });
  };

  const camera = createCamera();

  /*
   * Both faces are placed by the width of the panel alone, so the panel stays put
   * on a flip, and the board grows to its right.
   */
  const place = (shown: ReturnType<typeof bench.shown> & { facing: 'front' | 'back' }) => html`
    <div class="w-max" style="margin-left: -${panelWidth(shown.spec.hp) / 2}px">
      ${faces[shown.facing](shown)}
    </div>
  `;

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
        class="group/stage bg-textured focus-visible:outline-accent absolute inset-0 cursor-grab touch-none overflow-hidden select-none active:cursor-grabbing focus-visible:-outline-offset-2 focus-visible:outline-2"
        style="${texture}"
        tabindex="0"
        data-part="stage"
        data-powered="${bench.powered}"
        ${pannable(camera)}
        ${on('pointerdown', takeFocus)}
        ${on('keydown', press)}
      >
        <div class="absolute top-12 left-1/3 origin-top-left" style="${world}" data-world>
          ${$each(drawing).$as(place)}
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
  `;
};
