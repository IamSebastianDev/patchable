import { combined, derived } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { Board } from '../board/board.component.js';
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

  /*
   * Both faces are placed by the width of the panel alone, so the panel stays put
   * on a flip, and the board grows to its right.
   */
  const place = (shown: ReturnType<typeof bench.shown> & { facing: 'front' | 'back' }) => html`
    <div
      class="w-max pr-8 pb-8"
      style="margin-left: max(2rem, calc(33% - ${panelWidth(shown.spec.hp) / 2}px))"
    >
      ${faces[shown.facing](shown)}
    </div>
  `;

  return html`
    <div
      class="group/stage bg-textured focus-visible:outline-accent min-h-120 min-w-0 flex-1 overflow-auto bg-local pt-12 select-none focus-visible:-outline-offset-2 focus-visible:outline-2 lg:min-h-0"
      tabindex="0"
      data-part="stage"
      data-powered="${bench.powered}"
      ${on('pointerdown', takeFocus)}
      ${on('keydown', press)}
    >
      ${$each(drawing).$as(place)}
    </div>
  `;
};
