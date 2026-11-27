import { derived } from '@grainular/grains';
import { $render, html, on } from '@grainular/nord';
import { moveControl, type Editor } from '@patchable/editor';
import { layoutControls } from '../layout/layout-controls.js';
import type { Point } from '../layout/point.js';
import { Design } from './design.component.js';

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
 * Where the panel is arranged, and tried out: while the sound is being tested
 * the handles step aside, so that knobs can be turned. It holds the keyboard
 * focus, because the panel inside it is redrawn on every change.
 */
export const Stage = ({ editor }: { readonly editor: Editor }) => {
  const { bench, draft, selection, removeSelected } = editor;

  const panel = derived(bench.shown, ({ spec, values }) =>
    Design({ editor, module: { id: 'draft', spec, values } }),
  );

  /** Moves the selection a pixel at a time, or ten with Shift. */
  const nudge = (direction: Point, step: number) => {
    const id = selection();
    const at = id === undefined ? undefined : layoutControls(bench.shown().spec).get(id);
    if (id === undefined || !at) return;

    draft.edit(moveControl({ id, x: at.x + direction.x * step, y: at.y + direction.y * step }));
  };

  const press = (event: KeyboardEvent) => {
    const direction = arrows[event.key];
    const deletes = event.key === 'Delete' || event.key === 'Backspace';
    if (bench.powered() || (!direction && !deletes)) return;

    event.preventDefault();
    if (direction) return nudge(direction, event.shiftKey ? 10 : 1);

    removeSelected();
  };

  return html`
    <div
      class="group/stage bg-rail select-none focus-visible:outline-accent flex justify-center self-start rounded-lg p-6 focus-visible:outline-2"
      tabindex="0"
      data-part="stage"
      data-powered="${bench.powered}"
      ${on('pointerdown', takeFocus)}
      ${on('keydown', press)}
    >
      ${$render(panel)}
    </div>
  `;
};
