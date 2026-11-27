import { combined, derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ControlModel, Editor } from '@patchable/editor';
import { DECAL_SIZE } from '../../decal/decal-size.js';
import { IMAGE_SIZE } from '../../decal/image-size.js';
import type { ModelLayout } from '../../layout/layout-model.js';
import { PANEL_HEIGHT } from '../../layout/panel-size.js';
import { movable, type Drag } from '../movable.directive.js';

type ResizeGripProps = {
  readonly editor: Editor;
  readonly layout: ModelLayout;
  readonly control: Extract<ControlModel, { kind: 'decal' | 'image' }>;
};

const fallbacks = { decal: DECAL_SIZE, image: IMAGE_SIZE };

/** Nothing gets so small that it cannot be found again. */
const SMALLEST = 8;
/** Half the grip, which stays this far inside the panel's edges. */
const INSET = 6;

const within = (value: number, size: number) => Math.min(size - INSET, Math.max(INSET, value));

/**
 * The corner of the selected decal or picture, dragged to make it larger or
 * smaller. As with moving, only letting go is a change to undo.
 */
export const ResizeGrip = ({ editor, layout, control }: ResizeGripProps) => {
  const { selection, quietly } = editor;
  const { size, kind } = control;
  let from: number | undefined;

  // It grows from its middle, so the corner moves half as far as it grows.
  const sized = ({ by }: Drag) =>
    Math.max(SMALLEST, Math.round((from || fallbacks[kind]) + by.x + by.y));

  const resizing = {
    onGrab: () => {
      from = size();
    },
    onDrag: (drag: Drag) => quietly(() => size.set(sized(drag))),
    onDrop: (drag: Drag | undefined) => {
      quietly(() => size.set(from));
      if (drag) size.set(sized(drag));
    },
  };

  // At the corner, or as near to it as the panel goes.
  const style = derived(
    combined([layout.controlAt(control), size, layout.width]),
    ([{ x, y }, side, width]) => {
      const half = (side || fallbacks[kind]) / 2;

      return `left: ${within(x + half, width)}px; top: ${within(y + half, PANEL_HEIGHT)}px`;
    },
  );

  return html`
    <button
      type="button"
      class="border-accent bg-surface absolute z-10 size-3 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize touch-none rounded-sm border-2 p-0"
      title="Drag to resize"
      data-part="resize"
      hidden="${derived(selection, (current) => current !== control)}"
      style="${style}"
      ${movable(resizing)}
    ></button>
  `;
};
