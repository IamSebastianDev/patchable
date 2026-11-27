import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { moveControl, type Editor } from '@patchable/editor';
import type { Control } from '@patchable/spec';
import type { Point } from '../layout/point.js';
import type { Carrying } from '../shared/create-carrying.js';
import { controlLines } from '../snap/control-lines.js';
import { REACH } from '../snap/reach.js';
import { snap } from '../snap/snap.js';
import { movable, type Drag } from './movable.directive.js';

type HandleProps = {
  readonly editor: Editor;
  readonly control: Control;
  /** Where every control of the panel is. */
  readonly positions: ReadonlyMap<string, Point>;
  readonly panel: { readonly width: number; readonly height: number };
  readonly carrying: Carrying;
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
export const Handle = (props: HandleProps) => {
  const { editor, control, positions, panel, carrying } = props;
  const { id, kind } = control;
  const at = positions.get(id)!;
  const { selection, select, draft } = editor;

  const selected = derived(
    selection,
    (current) => current?.part === 'control' && current.id === id,
  );
  const lines = controlLines({ id, positions, panel });

  /** Where a drag ends up: lined up with what is close, and still on the panel. */
  const placed = ({ by, scale, free }: Drag) => {
    // A reach of nothing is how snapping is held off.
    const snapped = snap({ ...lines, by, reach: free ? -1 : REACH / scale });

    return {
      by: {
        x: within(at.x + snapped.by.x, panel.width) - at.x,
        y: within(at.y + snapped.by.y, panel.height) - at.y,
      },
      guides: snapped.guides,
    };
  };

  const onDrag = (drag: Drag) => carrying.carry({ id, ...placed(drag) });
  const onDrop = (drag: Drag | undefined) => {
    carrying.carry(undefined);
    if (!drag) return;

    const { by } = placed(drag);
    draft.edit(moveControl({ id, x: at.x + by.x, y: at.y + by.y }));
  };

  const style = carrying.follow(() => {
    const now = carrying.shift(id, at);
    return `left: ${now.x}px; top: ${now.y}px`;
  });

  return html`
    <div
      class="data-[selected=true]:border-accent hover:bg-accent/10 group-data-[powered=true]/stage:hidden absolute -translate-x-1/2 cursor-move touch-none rounded-md border border-dashed border-transparent ${boxes[kind]}"
      data-handle="${id}"
      data-selected="${selected}"
      style="${style}"
      ${movable({
        onGrab: () => select({ part: 'control', id }),
        onDrag,
        onDrop,
      })}
    ></div>
  `;
};
