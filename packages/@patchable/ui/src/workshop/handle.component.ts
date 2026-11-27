import { derived, grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { moveControl, type Editor } from '@patchable/editor';
import type { Control } from '@patchable/spec';
import type { Point } from '../layout/point.js';
import { movable } from './movable.directive.js';

type HandleProps = {
  readonly editor: Editor;
  readonly control: Control;
  readonly at: Point;
  readonly panel: { readonly width: number; readonly height: number };
};

/** How much room each kind takes up, around the point it is placed by. */
const boxes: Readonly<Record<Control['kind'], string>> = {
  knob: 'h-21 w-14 -translate-y-7',
  slider: 'h-21 w-14 -translate-y-7',
  jack: 'size-9 -translate-y-1/2',
  switch: 'size-9 -translate-y-1/2',
  button: 'size-9 -translate-y-1/2',
  led: 'size-5 -translate-y-1/2',
  scope: 'size-9 -translate-y-1/2',
};

const within = (value: number, size: number) => Math.min(size, Math.max(0, value));

/**
 * Lies over a control while arranging, so that pressing it selects and drags
 * instead of turning or patching.
 */
export const Handle = ({ editor, control, at, panel }: HandleProps) => {
  const { id, kind } = control;
  const { selection, select, draft } = editor;

  const selected = derived(
    selection,
    (current) => current?.part === 'control' && current.id === id,
  );
  // Only the handle moves while dragging; the control follows on release.
  const offset = grain<Point>({ x: 0, y: 0 });

  const onDrop = (by: Point | undefined) => {
    offset.set({ x: 0, y: 0 });
    if (!by) return;

    const x = within(at.x + by.x, panel.width);
    const y = within(at.y + by.y, panel.height);
    draft.edit(moveControl({ id, x, y }));
  };

  const style = derived(
    offset,
    ({ x, y }) => `left: ${at.x}px; top: ${at.y}px; transform: translate(${x}px, ${y}px)`,
  );

  return html`
    <div
      class="data-[selected=true]:border-accent hover:bg-accent/10 group-data-[powered=true]/stage:hidden absolute -translate-x-1/2 cursor-move touch-none rounded-md border border-dashed border-transparent ${boxes[kind]}"
      data-handle="${id}"
      data-selected="${selected}"
      style="${style}"
      ${movable({
        onGrab: () => select({ part: 'control', id }),
        onDrag: offset.set,
        onDrop,
      })}
    ></div>
  `;
};
